"""Tạo giọng đọc cho video 01 bằng Kokoro (TTS mã nguồn mở, chạy trên máy) và ghi mốc thời gian.
Chạy: KOKORO_DIR=<thư mục chứa kokoro-v1.0.onnx và voices-v1.0.bin> python3 giong.py [giọng] [tốc độ]
Kết quả: ../out/giong.wav và ../moc.js (mốc từng cảnh + mốc từng chữ để phim và phụ đề khớp lời)."""
import os, sys, json, re, wave
import numpy as np
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

GOC = os.path.dirname(os.path.abspath(__file__)); D = os.environ.get('KOKORO_DIR', '.')
GIONG = sys.argv[1] if len(sys.argv) > 1 else 'am_fenrir'; NHANH = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
PHIM = sys.argv[3] if len(sys.argv) > 3 else '01'; DUOI = '' if PHIM == '01' else str(int(PHIM))   # phim 01 dùng moc.js, giong.wav; phim khác thêm số
# Lời đọc lấy thẳng từ bảng LOI trong phim01.js để hai nơi không lệch nhau
js = open(os.path.join(GOC, '..', f'phim{PHIM}.js'), encoding='utf-8').read()
khoi = js[js.index('const LOI = ['):js.index('];', js.index('const LOI = ['))]
LOI = [bytes(m.group(2), 'utf-8').decode('unicode_escape').encode('latin-1').decode('utf-8') for m in re.finditer(r"\[[\d.]+, [\d.]+, (['\"])((?:\\.|(?!\1).)*)\1\]", khoi)]
assert len(LOI) >= 4, len(LOI)
NGHI_RIENG = {'01': [0.15, 0.15, 0.2, 0.15, 0.2, 0.2, 0.3, 0.3, 0.35, 0.45, 0.4, 0.6, 0.3], '04': [0.15, 0.2, 0.2, 0.2, 0.25, 0.25, 0.3, 0.3, 0.3, 0.35, 0.55, 0.7]}
NGHI = NGHI_RIENG.get(PHIM, [0.22] * (len(LOI) - 1))   # khoảng lặng sau mỗi đoạn

k = Kokoro(os.path.join(D, 'kokoro-v1.0.onnx'), os.path.join(D, 'voices-v1.0.bin')); w = WhisperModel('small', device='cpu', compute_type='int8')
def cat_lang(x, sr):  # cắt khoảng lặng đầu cuối
    y = np.abs(x) > 0.012; i = np.argmax(y); j = len(y) - np.argmax(y[::-1]); return x[max(0, i - int(.02 * sr)): j + int(.06 * sr)]
SR = None; doan = []; moc = [0.0]; tu_all = []; t = 0.0
for i, s in enumerate(LOI):
    x, sr = k.create(s.replace('"', ''), voice=GIONG, speed=NHANH, lang='en-us'); SR = SR or sr; x = cat_lang(x.astype(np.float32), sr)
    x16 = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = w.transcribe(x16, language='en', word_timestamps=True, beam_size=3)
    ws = [(t + a.start, t + a.end) for sg in segs for a in sg.words]
    tu_all.append(ws if len(ws) == len(s.split(' ')) else None)
    doan.append(x); t += len(x) / sr
    if i < len(LOI) - 1: g = NGHI[i]; doan.append(np.zeros(int(g * sr), np.float32)); t += g
    moc.append(round(t, 3))
moc[-1] = round(t + (2.2 if PHIM == '04' else 1.2), 3)   # giữ hình cuối thêm 1,2 giây
x = np.concatenate(doan + [np.zeros(int((2.2 if PHIM == '04' else 1.2) * SR), np.float32)]); x = x / np.abs(x).max() * 0.9
os.makedirs(os.path.join(GOC, '..', 'out'), exist_ok=True)
with wave.open(os.path.join(GOC, '..', 'out', f'giong{DUOI}.wav'), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
with open(os.path.join(GOC, '..', f'moc{DUOI}.js'), 'w', encoding='utf-8') as f:
    f.write(f'// Mốc thời gian theo giọng đọc ({GIONG}, tốc độ {NHANH}); do am-thanh/giong.py ghi, đừng sửa tay.\n')
    f.write('window.MOC = ' + json.dumps(moc) + ';\nwindow.TU = ' + json.dumps([[[round(a, 2), round(b, 2)] for a, b in ws] if ws else None for ws in tu_all]) + ';\n')
print('tổng', moc[-1], 'giây; đoạn khớp từng chữ:', sum(1 for a in tu_all if a), '/', len(LOI)); print(moc)
