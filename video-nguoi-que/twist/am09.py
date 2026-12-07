"""Nhạc nền + hiệu ứng cho phim 09, trộn dưới giọng đọc work/voice09.wav (giọng tự động).
Dùng: python3 am09.py  → work/mix09.wav (48 kHz stereo, khoảng -14 LUFS)."""
import subprocess, numpy as np, wave

SR = 48000; DUR = 1896 / 30; N = int(DUR * SR); rng = np.random.default_rng(9)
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
BPM = 118; beat = 60 / BPM; bar = 4 * beat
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
# hoàng hôn mở đầu · trưa: nhạc nhún · hoàng hôn: thưa · đêm lửa: trống dồn · bình minh: nhạc trở lại
khuc(3.7, 19.2); khuc(19.5, 35.4, 0.85, thua=True)
for k in range(15): dat(music, 35.7 + k * 0.5, trong(), 0.55); dat(music, 35.7 + k * 0.5 + 0.17, trong(), 0.28)
for k in range(8): dat(music, 44.5 + k * 0.66, trong(), 0.3)
for k in range(8): dat(music, 53.4 + k * 0.4, trong(), 0.5)
khuc(56.8, 62.6, 0.9)
for a, b in ((19.0, 19.35), (35.2, 35.55), (62.4, 62.9)):
    i, j = int(a * SR), int(b * SR); music[i:j] *= np.linspace(1, 0, j - i); music[j:int((b + 0.2) * SR)] *= 0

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

def tic(): t = tg(0.03); return on(0.03, 2500, 9000) * np.exp(-t * 200)
def chuong(f=1760): t = tg(1.1); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.0 * t) + 0.25 * np.sin(2 * np.pi * f * 3.0 * t)) * np.exp(-t * 5)
def cua(d=1.0): t = tg(d); return on(d, 200, 2500) * np.sin(np.pi * t / d) ** 0.8 * 0.6 + np.sin(2 * np.pi * 70 * t) * np.sin(np.pi * t / d) * 0.4
def gio(d):  # gió
    t = tg(d); x = on(d, 250, 2200); return x * (0.55 + 0.45 * np.sin(2 * np.pi * 0.45 * t + 1)) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6)
def lua(d, am=1.0):  # lửa: nền ù ù + lép bép
    t = tg(d); x = on(d, 80, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * 0.8; n = int(d * 14)
    for k in range(n): i = int(rng.uniform(0, d - 0.05) * SR); c = on(0.03, 1500, 8000) * np.exp(-tg(0.03) * 150) * rng.uniform(0.5, 1.4); x[i:i + len(c)] += c[: len(x) - i]
    return x * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.6) * am
def xeo(d=1.2): t = tg(d); return on(d, 3000, 11000) * np.exp(-t * 2.5) * np.minimum(1, t * 30)
def bua(): t = tg(0.12); return on(0.12, 600, 4000) * np.exp(-t * 50) + 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 45)
def toe(d=0.5): t = tg(d); return on(d, 400, 6000) * np.sin(np.pi * t / d) ** 0.5 * np.exp(-t * 3)
def quet(): t = tg(0.25); return on(0.25, 4000, 10000) * np.exp(-t * 14) * np.minimum(1, t * 80)
# mở đầu: quẹt lửa, lửa bén
dat(sfx, 0.05, quet(), 0.9); dat(sfx, 0.3, lua(3.3), 0.8); dat(sfx, 2.1, vut(0.6), 0.4)
# trưa: gió, lo lắng
dat(sfx, 3.6, gio(5.0), 0.5); dat(sfx, 6.8, vut(), 0.4); dat(sfx, 8.7, vut(), 0.45); dat(sfx, 11.7, ting(1568), 0.35)
for k, t0 in enumerate((13.0, 13.35, 13.7, 14.05, 14.4)): dat(sfx, t0, bua(), 0.8)
dat(sfx, 14.2, vut(0.6), 0.4); dat(sfx, 15.3, vut(), 0.4)
for t0 in (15.7, 16.2, 16.7, 17.2, 17.7): dat(sfx, t0, toe(), 0.7)
dat(sfx, 18.3, vut(0.6), 0.45)
# hoàng hôn: quẹt diêm, đốt dải cỏ
dat(sfx, 19.5, quet(), 0.9); dat(sfx, 20.6, buoc(), 0.4); dat(sfx, 21.0, buoc(), 0.4); dat(sfx, 21.4, buoc(), 0.4)
dat(sfx, 22.2, lua(3.4), 1.0); dat(sfx, 24.1, vut(0.7), 0.45); dat(sfx, 25.3, xeo(0.8), 0.4)
dat(sfx, 25.8, vut(), 0.4); dat(sfx, 27.6, cuoi(1.4), 0.55); dat(sfx, 29.2, cuoi(1.0), 0.4); dat(sfx, 30.4, vut(), 0.4)
for t0 in (30.8, 31.2, 31.6): dat(sfx, t0, vai(0.25), 0.5)
dat(sfx, 32.2, vut(), 0.35); dat(sfx, 33.0, ting(1318), 0.3); dat(sfx, 33.9, vai(0.5), 0.4)
# đêm: lửa tràn tới, dừng, tắt
dat(sfx, 35.6, lua(8.2), 0.7); dat(sfx, 37.9, gio(3.0), 0.7); dat(sfx, 38.0, lua(5.4), 1.0)
dat(sfx, 41.2, bop(), 0.8); dat(sfx, 41.8, vut(0.5), 0.4); dat(sfx, 42.4, ting(2093), 0.3); dat(sfx, 43.0, xeo(1.5), 0.8)
dat(sfx, 44.4, vut(), 0.4); dat(sfx, 44.6, lua(3.2), 0.5); dat(sfx, 46.3, vut(0.6), 0.45); dat(sfx, 47.8, vut(), 0.4); dat(sfx, 49.0, ting(1568), 0.35)
# tường ướt bốc hơi rồi bùng cháy
dat(sfx, 49.8, lua(6.8), 0.7); dat(sfx, 50.0, xeo(3.0), 0.5); dat(sfx, 53.9, xeo(1.2), 0.7); dat(sfx, 54.9, dam(1.0), 0.8); dat(sfx, 55.0, lua(1.9), 1.3); dat(sfx, 55.4, vut(0.7), 0.5)
# bình minh
dat(sfx, 56.7, chuong(1568), 0.35); dat(sfx, 57.9, ting(2093), 0.35); dat(sfx, 59.0, vut(), 0.4); dat(sfx, 60.4, xeo(0.9), 0.3); dat(sfx, 61.3, vut(0.7), 0.45); dat(sfx, 62.0, ting(1568), 0.35)

# ---------- trộn: giọng làm chuẩn, nhạc tự hạ khi có lời ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/voice09.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
with wave.open("work/mix09_raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix09_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "work/mix09.wav"], check=True)
print("xong: work/mix09.wav")
