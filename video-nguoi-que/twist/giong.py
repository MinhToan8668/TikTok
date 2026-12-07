"""Giọng đọc tự động (Kokoro, chạy trên máy) + mốc từng chữ cho một phim.
Dùng: python3 giong.py <số phim> <file lời .txt> [giọng=am_fenrir] [tốc độ=1.1]
Ra:   work/voice<NN>.wav (48 kHz mono, đã rút khoảng lặng dài) và work/tu<NN>.json [[chữ, bắt đầu, kết thúc], ...]"""
import sys, json, re, wave, numpy as np
from kokoro import KPipeline
from faster_whisper import WhisperModel

NN, LOI = sys.argv[1], open(sys.argv[2], encoding="utf-8").read()
GIONG = sys.argv[3] if len(sys.argv) > 3 else "am_fenrir"; NHANH = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
SR0, SR = 24000, 48000
cau = [c.strip() for c in re.split(r"\n\s*\n", LOI) if c.strip()]          # mỗi đoạn cách nhau một dòng trống
p = KPipeline(lang_code="a"); doan = []
for i, c in enumerate(cau):
    x = np.concatenate([np.asarray(a, dtype=np.float32) for _, _, a in p(c.replace("\n", " "), voice=GIONG, speed=NHANH)])
    y = np.abs(x) > 0.012; a, b = np.argmax(y), len(y) - np.argmax(y[::-1]); x = x[max(0, a - 480): b + 1200]   # cắt lặng đầu cuối
    doan.append(x); doan.append(np.zeros(int(0.14 * SR0), np.float32))                                         # nghỉ ngắn giữa đoạn như mẫu
x = np.concatenate(doan[:-1]); x = x / np.abs(x).max() * 0.9
x48 = np.interp(np.arange(0, len(x), SR0 / SR), np.arange(len(x)), x).astype(np.float32)
with wave.open(f"work/voice{NN}.wav", "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x48 * 32767).astype(np.int16).tobytes())
x16 = np.interp(np.arange(0, len(x), SR0 / 16000), np.arange(len(x)), x).astype(np.float32)
segs, _ = WhisperModel("base.en", compute_type="int8").transcribe(x16, language="en", word_timestamps=True)
W = [[w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)] for s in segs for w in s.words]
json.dump(W, open(f"work/tu{NN}.json", "w"))
n = len(LOI.split()); print(f"{len(x) / SR0:.1f} giây, {n} từ trong lời, {len(W)} từ nhận được, {n / (len(x) / SR0):.2f} từ/giây")
