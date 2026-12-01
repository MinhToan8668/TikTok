"""Nhạc nền + hiệu ứng cho phim 06, trộn dưới giọng đọc work/voice06.mp3 (giọng giữ nguyên).
Dùng: python3 am06.py  → work/mix06.wav (48 kHz stereo, khoảng -14 LUFS)."""
import subprocess, numpy as np, wave

SR = 48000; DUR = 2634 / 30; N = int(DUR * SR); rng = np.random.default_rng(6)
tg = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def loc(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (f / hi) ** 6)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 6)); return np.fft.irfft(X, len(x))
on = lambda d, lo=20, hi=16000: loc(rng.standard_normal(int(d * SR)), lo, hi)
def dat(buf, t0, x, am=1.0):
    i = int(t0 * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[: j - i] * am

# ---------- nhạc cụ ----------
def marimba(m, d=0.5): t = tg(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 8) * (1 - np.exp(-t * 600))
def bass(m, d=0.4): t = tg(d); f = hz(m); return loc(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t), 30, 700) * np.exp(-t * 6) * (1 - np.exp(-t * 300))
def lac(d=0.06): t = tg(d); return on(d, 5000, 12000) * np.exp(-t * 60)
def bop(): t = tg(0.1); return on(0.1, 700, 4000) * np.exp(-t * 55) + 0.6 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 60)
def trong(): t = tg(0.3); return np.sin(2 * np.pi * (52 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 12)

music = np.zeros(N)
BPM = 112; beat = 60 / BPM; bar = 4 * beat
PROG = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]
MOT = [[72, None, 76, 79, None, 76, 72, None], [69, None, 72, 76, None, 72, 69, None], [65, None, 69, 72, None, 69, 77, None], [67, None, 71, 74, None, 79, 74, None]]
def khuc(t0, t1, am=1.0, thua=False):
    t = t0; i = 0
    while t < t1 - 0.05:
        root, ch = PROG[i % 4]
        for k in range(4):
            if t + k * beat >= t1: break
            dat(music, t + k * beat, bass(root + (0 if k % 2 == 0 else 7)), 0.55 * am)
            if not thua and k in (1, 3): dat(music, t + k * beat, sum(marimba(n, 0.25) for n in ch) / 3, 0.35 * am); dat(music, t + k * beat, bop(), 0.18 * am)
            if not thua and k in (0, 2): dat(music, t + k * beat, trong(), 0.3 * am)
        for k, n in enumerate(MOT[i % 4]):
            if t + k * beat / 2 >= t1: break
            if not thua: dat(music, t + k * beat / 2, lac(), 0.12 * am)
            if n and (not thua or k % 4 == 0): dat(music, t + k * beat / 2, marimba(n), 0.4 * am)
        t += bar; i += 1
khuc(0.0, 30.6); khuc(30.8, 44.0, 0.9, thua=True); khuc(44.1, 55.3, 0.85)
# hồi hộp lúc anh đi lùi: tiếng tim đập + nốt trầm kéo dài
t = tg(12.4); dr = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t) + 0.25 * np.sin(2 * np.pi * 110.3 * t)) * np.minimum(1, t / 2) * np.minimum(1, (12.4 - t) / 0.5) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t))
dat(music, 55.6, dr, 0.5)
for k in range(15): dat(music, 56.0 + k * 0.78, trong(), 0.5); dat(music, 56.0 + k * 0.78 + 0.2, trong(), 0.3)
khuc(68.2, 86.4, 0.85)
for a, b in ((30.4, 30.8), (55.1, 55.5), (86.2, 86.6)):  # tắt dần ở chỗ ngắt
    i, j = int(a * SR), int(b * SR); music[i:j] *= np.linspace(1, 0, j - i); music[j:int((b + 0.25) * SR)] *= 0

# ---------- hiệu ứng ----------
sfx = np.zeros(N)
def vut(d=0.45): t = tg(d); x = rng.standard_normal(len(t)); f = 400 + 5000 * np.sin(np.pi * t / d) ** 1.3; return np.sin(np.pi * t / d) ** 2 * loc(x, 300, 7000) * (0.4 + 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) ** 2)
def keng(f=900, d=0.7): t = tg(d); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 7)
def dam(d=1.3): t = tg(d); return on(d, 200, 7000) * np.exp(-t * 4) * np.minimum(1, t * 40) + np.sin(2 * np.pi * (110 - 55 * t) * t) * np.exp(-t * 6) + keng(1400, d)[: len(t)] * 0.3
def chup(): t = tg(0.12); x = on(0.12, 2500, 9000) * np.exp(-t * 60); x[int(0.06 * SR):] += (on(0.06, 2500, 9000) * np.exp(-tg(0.06) * 70))[: len(x) - int(0.06 * SR)]; return x
def dong_co(d, f0=58): t = tg(d); return loc(np.sign(np.sin(2 * np.pi * f0 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)), 40, 500) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)
def phanh(d=0.8): t = tg(d); f = 1500 - 500 * t / d; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + on(d, 1800, 5000) * 0.5) * np.sin(np.pi * t / d) ** 0.7
def coi(d=0.28, f=420): t = tg(d); return loc(np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.26 * t)), 200, 3000) * np.minimum(1, (d - t) / 0.04) * 0.5
def cha(d): t = tg(d); return on(d, 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 5.7 * t)) * np.minimum(1, t / 0.1)
def ting(f=1568): t = tg(0.9); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 6)
def cuoi(d=1.4): t = tg(d); return loc(np.sign(np.sin(2 * np.pi * (170 + 30 * np.sin(2 * np.pi * 6 * t)) * t)), 150, 1600) * (np.sin(2 * np.pi * 6 * t) > 0) * np.minimum(1, (d - t) / 0.3) * 0.5
def buoc(): t = tg(0.1); return np.sin(2 * np.pi * 110 * t) * np.exp(-t * 40) + on(0.1, 800, 3000) * np.exp(-t * 80) * 0.2
def vai(d=0.7): t = tg(d); return on(d, 200, 1800) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))

dat(sfx, 0.33, keng(700), 0.7); dat(sfx, 0.45, bop(), 0.8); dat(sfx, 2.2, vut(0.7), 0.5)
dat(sfx, 4.32, dam(1.2), 0.9); dat(sfx, 5.0, coi(0.5, 380), 0.35)
for t0 in (16.9, 30.8, 44.1, 68.1, 71.9, 80.9): dat(sfx, t0 - 0.15, vut(), 0.55)
dat(sfx, 17.6, ting(1318), 0.4)
for k, t0 in enumerate((19.4, 20.8, 22.3, 23.3, 24.2)): dat(sfx, t0, bop(), 0.5); dat(sfx, t0 + 0.03, keng(900 + k * 160, 0.3), 0.22)
for t0 in (27.9, 28.3, 28.6, 29.2, 29.5, 30.0): dat(sfx, t0, chup(), 0.6)
dat(sfx, 31.7, keng(1100, 0.5), 0.5)
dat(sfx, 33.6, keng(650, 0.5), 0.5); dat(sfx, 34.7, dam(0.6), 0.45); dat(sfx, 35.4, keng(800, 0.4), 0.4)
dat(sfx, 36.3, cha(1.8), 0.4)
dat(sfx, 38.5, dong_co(5.6, 70), 0.3); dat(sfx, 42.0, cuoi(1.7), 0.5); dat(sfx, 43.6, vut(0.6), 0.5)
for k in range(12): dat(sfx, 44.4 + k * 0.3, buoc(), 0.3)
dat(sfx, 48.5, vai(), 0.6); dat(sfx, 50.3, ting(1046), 0.3)
dat(sfx, 58.6, bop(), 0.5); dat(sfx, 59.7, vut(0.4), 0.4)
for k in range(11): dat(sfx, 60.7 + k * 0.47, buoc(), 0.45)
dat(sfx, 59.5, dong_co(7.5, 50), 0.45); dat(sfx, 61.0, dong_co(6.0, 64), 0.35)
dat(sfx, 64.2, phanh(1.0), 0.45); dat(sfx, 65.4, phanh(0.9), 0.4); dat(sfx, 66.2, phanh(0.6), 0.3); dat(sfx, 66.9, coi(0.18), 0.5); dat(sfx, 67.15, coi(0.18), 0.5)
dat(sfx, 68.3, dong_co(3.4, 80), 0.25); dat(sfx, 72.0, dong_co(5.6, 46), 0.22)
dat(sfx, 79.9, buoc(), 0.6); dat(sfx, 80.3, ting(1568), 0.45)
dat(sfx, 81.0, dong_co(4.6, 74), 0.25); dat(sfx, 84.5, ting(2093), 0.4); dat(sfx, 85.5, dong_co(1.8, 110), 0.45); dat(sfx, 86.6, coi(0.6, 340), 0.5)
dat(sfx, 2618 / 30, dam(1.6), 1.0)

# ---------- trộn: giọng làm chuẩn, nhạc tự hạ khi có lời ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/voice06.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
def tb(x, k): c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k - k // 2)])); return (c[k:k + len(x)] - c[:len(x)]) / k  # trung bình trượt nhanh
k = int(0.02 * SR); env = np.sqrt(np.maximum(tb(voice ** 2, k), 0)); gate = env > 0.25 * np.percentile(env, 90)
vref = np.sqrt(np.mean(voice[gate] ** 2))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
music *= vref * 10 ** (-13 / 20) / rms(music)
sm = int(0.25 * SR); duck = 1 - 0.5 * np.clip(tb(gate.astype(float), sm), 0, 1); music *= duck
sfx *= vref * 10 ** (-8 / 20) / rms(sfx); pk = np.abs(sfx).max(); vpk = np.abs(voice).max()
if pk > 0.8 * vpk: sfx *= 0.8 * vpk / pk
tt = np.arange(N) / SR; music *= np.minimum(1, tt / 0.3)
mix = voice + music + sfx
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x[gate] ** 2)) + 1e-12)
print(f"khi có lời: giọng {db(voice):.1f} dBFS, nhạc {db(music) - db(voice):+.1f} dB, hiệu ứng {db(sfx) - db(voice):+.1f} dB")
st = np.stack([mix, mix], 1); st = (np.clip(st / max(1.0, np.abs(st).max()), -1, 1) * 32767).astype(np.int16)
with wave.open("work/mix06_raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix06_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "work/mix06.wav"], check=True)
print("xong: work/mix06.wav")
