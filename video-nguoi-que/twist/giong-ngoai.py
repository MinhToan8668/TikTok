"""Dùng giọng thu sẵn (vd. ElevenLabs) thay giọng tự động cho một phim đã dựng theo giọng Kokoro.
Dùng: python3 giong-ngoai.py 11 work/el11.mp3 [nhanh=1.15] [nghi=0.35] [dài phim cũ, giây = 58.2]
 - rút các quãng lặng dài hơn `nghi` giây xuống còn `nghi`, rồi tăng tốc `nhanh` lần (atempo, giữ cao độ)
 - ghi work/voiceNN.wav + work/tuNN.json (mốc từng chữ, chữ theo lời gốc) cho phude.py / amNN.py
 - ghi work/mapNN.json: các cặp mốc [giây cũ (theo giọng Kokoro), giây mới] để kéo giãn hình và dời hiệu ứng
CHI_GIONG=1: chỉ ghi work/voiceNN.wav (dùng trên máy khác, đã có mapNN.json).
Giữ bản Kokoro ở work/voiceNN_kokoro.wav, work/tuNN_kokoro.json."""
import sys, os, json, re, subprocess, difflib, numpy as np
NN, SRC = sys.argv[1], sys.argv[2]
NHANH = float(sys.argv[3]) if len(sys.argv) > 3 else 1.15; NGHI = float(sys.argv[4]) if len(sys.argv) > 4 else 0.35
DAI = float(sys.argv[5]) if len(sys.argv) > 5 else 1746 / 30
SR = 48000
doc = lambda f, sr: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
x = doc(SRC, SR)
# 1) tìm quãng lặng theo năng lượng khung 10 ms
h = int(0.01 * SR); e = np.sqrt(np.mean(x[: len(x) // h * h].reshape(-1, h) ** 2, 1)); im = 20 * np.log10(e + 1e-9) < 20 * np.log10(e.max()) - 40
giu = np.ones(len(x), bool); k = 0
while k < len(im):
    if im[k]:
        j = k
        while j < len(im) and im[j]: j += 1
        a, b = k * h, j * h; dai = (b - a) / SR
        lim = 0.15 if k == 0 or j == len(im) else NGHI   # lặng đầu/cuối cắt gần hết
        if dai > lim: c = int((dai - lim) * SR); m = (a + b) // 2; giu[m - c // 2: m - c // 2 + c] = False
        k = j
    else: k += 1
y = x[giu]; cu2moi = np.cumsum(giu) / SR          # giây gốc -> giây sau khi rút lặng
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={NHANH}", "-c:a", "pcm_s16le", f"work/voice{NN}.wav"], input=y.astype(np.float32).tobytes(), check=True)
v = doc(f"work/voice{NN}.wav", 16000)
print(f"giọng gốc {len(x) / SR:.1f} s -> rút lặng {len(y) / SR:.1f} s -> x{NHANH} = {len(v) / 16000:.1f} s")
if os.environ.get("CHI_GIONG"): sys.exit()   # máy khác: chỉ làm lại work/voiceNN.wav, giữ tuNN.json / mapNN.json đã commit
from faster_whisper import WhisperModel
# 2) mốc từng chữ trên giọng mới, chữ lấy theo lời gốc
segs, _ = WhisperModel("base.en", compute_type="int8").transcribe(v, language="en", word_timestamps=True)
W = [[w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)] for s in segs for w in s.words]
chu = open(f"work/loi{NN}.txt", encoding="utf-8").read().split()
chuan = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
cap = {}   # chỉ số chữ trong lời -> chỉ số trong W
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [chuan(c) for c in chu], [chuan(w[0]) for w in W], autojunk=False).get_opcodes():
    if tag in ("equal", "replace") and i2 - i1 == j2 - j1:
        for k in range(i2 - i1): W[j1 + k][0] = chu[i1 + k]; cap[i1 + k] = j1 + k
json.dump(W, open(f"work/tu{NN}.json", "w"))
# 3) bảng dời thời gian cũ -> mới theo chữ đầu mỗi câu (chữ khớp được); phim mới dựng thẳng theo giọng này thì không cần
if not os.path.exists(f"work/tu{NN}_kokoro.json"): print(f"{len(cap)}/{len(chu)} chữ khớp lời, phim dài {len(v) / 16000 + 0.6:.1f} s (không có bản Kokoro, bỏ qua map)"); sys.exit()
K = json.load(open(f"work/tu{NN}_kokoro.json"))
moc = [[0.0, 0.0]]
for i in range(len(chu)):
    if i in cap and i < len(K) and (i == 0 or re.search(r"[.?!:]$", chu[i - 1])):
        a, b = K[i][1], W[cap[i]][1]
        if a > moc[-1][0] + 0.2 and b > moc[-1][1] + 0.2: moc.append([a, b])
du = len(v) / 16000; moc.append([K[-1][2], W[-1][2]]); moc.append([DAI, du + 0.6])
json.dump(moc, open(f"work/map{NN}.json", "w"))
print(f"{len(cap)}/{len(chu)} chữ khớp lời, {len(moc)} mốc, phim mới dài {du + 0.6:.1f} s")
