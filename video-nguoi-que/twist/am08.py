"""Nhạc nền + hiệu ứng cho phim 08, trộn dưới giọng đọc work/voice08_nhanh.wav (giọng đã rút khoảng lặng).
Dùng: python3 am08.py  → work/mix08.wav (48 kHz stereo, khoảng -14 LUFS)."""
import subprocess, numpy as np, wave

SR = 48000; DUR = 2058 / 30; N = int(DUR * SR); rng = np.random.default_rng(8)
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
# trưa: nhạc nhún vui · hoàng hôn: thưa dần · đêm bão: chỉ còn trống và tiếng gió · bình minh: nhạc trở lại
khuc(0.0, 4.2); khuc(9.9, 30.3); khuc(30.6, 42.0, 0.85, thua=True)
for k in range(12): dat(music, 43.7 + k * 0.55, trong(), 0.5); dat(music, 43.7 + k * 0.55 + 0.18, trong(), 0.25)
for k in range(8): dat(music, 50.4 + k * 0.68, trong(), 0.35)
khuc(59.2, 67.9, 0.9)
for a, b in ((4.0, 4.35), (30.1, 30.45), (41.8, 42.1), (67.7, 68.1)):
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
def gio(d):  # gió hú: nhiễu lọc dải hẹp, cao độ trôi lên xuống
    t = tg(d); x = on(d, 250, 2200); hu = np.sin(2 * np.pi * np.cumsum(420 + 260 * np.sin(2 * np.pi * 0.37 * t) + 120 * np.sin(2 * np.pi * 1.1 * t)) / SR)
    return (x * (0.55 + 0.45 * np.sin(2 * np.pi * 0.45 * t + 1)) + 0.22 * hu * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t))) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6)
def sam(d=2.2): t = tg(d); return (on(d, 30, 400) * np.exp(-t * 1.6) * 1.4 + on(d, 400, 5000) * np.exp(-t * 14) * 0.9) * np.minimum(1, t * 60)
def da(): t = tg(0.14); return on(0.14, 500, 3500) * np.exp(-t * 45) + 0.5 * np.sin(2 * np.pi * 170 * t) * np.exp(-t * 50)
def be(d=0.55, f=330): t = tg(d); vib = 1 + 0.06 * np.sin(2 * np.pi * 9 * t); return loc(np.sign(np.sin(2 * np.pi * f * vib * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)), 250, 2600) * np.sin(np.pi * t / d) ** 0.6 * 0.5
def song(d): t = tg(d); return on(d, 120, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.22 * t)) ** 2 * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
# trưa: sóng xa, đặt đá
dat(sfx, 0.0, song(4.3), 0.25); dat(sfx, 0.35, da(), 0.9); dat(sfx, 1.25, ting(1568), 0.3); dat(sfx, 2.6, vut(0.6), 0.4)
# bão năm xưa: gió, cừu bị hất
dat(sfx, 4.3, gio(5.7), 0.9); dat(sfx, 4.45, sam(1.8), 0.6); dat(sfx, 7.6, be(0.7, 380), 0.7); dat(sfx, 8.5, vut(0.8), 0.6)
dat(sfx, 9.75, vut(), 0.45); dat(sfx, 10.9, bop(), 0.4); dat(sfx, 11.9, bop(), 0.4); dat(sfx, 13.4, ting(1318), 0.35)
# đối thủ xây: bay trét vữa, gõ đá
dat(sfx, 15.85, vut(), 0.45)
for k, t0 in enumerate((16.3, 17.0, 17.6, 18.5, 19.3)): dat(sfx, t0, da(), 0.6); dat(sfx, t0 + 0.02, keng(700 + k * 90, 0.25), 0.15)
dat(sfx, 20.9, tic(), 0.7); dat(sfx, 21.25, tic(), 0.7)
for t0 in (22.4, 22.75, 23.1): dat(sfx, t0, bop(), 0.5)
# our guy xếp đá
dat(sfx, 23.5, vut(), 0.4)
for t0 in (24.1, 24.55, 25.0, 25.45): dat(sfx, t0, da(), 0.75)
dat(sfx, 25.75, vut(0.5), 0.4); dat(sfx, 27.3, vut(), 0.4); dat(sfx, 28.0, ting(2093), 0.25); dat(sfx, 29.5, be(0.5), 0.5)
# chế giễu, lũ trẻ
dat(sfx, 30.35, vut(), 0.45); dat(sfx, 33.5, cuoi(1.3), 0.55); dat(sfx, 34.7, vut(), 0.4)
for t0 in (36.3, 36.9): dat(sfx, t0, vai(0.3), 0.5)
dat(sfx, 37.9, cuoi(1.1), 0.35); dat(sfx, 39.2, vut(), 0.35); dat(sfx, 41.3, song(1.0), 0.3)
# bão: sấm, gió rít qua khe, đá lạch cạch, cừu
dat(sfx, 42.1, sam(2.6), 1.0); dat(sfx, 42.1, gio(17.2), 1.0); dat(sfx, 42.85, sam(1.6), 0.5)
t = tg(2.6); rit = np.sin(2 * np.pi * np.cumsum(900 + 500 * np.sin(2 * np.pi * 0.9 * t)) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * t)) * np.sin(np.pi * t / 2.6); dat(sfx, 43.8, rit, 0.35)
for k in range(9): dat(sfx, 47.0 + k * 0.13, da(), 0.35 + 0.05 * (k % 3))
dat(sfx, 48.5, be(0.6, 300), 0.5); dat(sfx, 50.25, vut(), 0.4)
dat(sfx, 52.6, vut(0.6), 0.5); dat(sfx, 54.15, dam(0.6), 0.5); dat(sfx, 55.0, da(), 0.6); dat(sfx, 55.3, da(), 0.6)
dat(sfx, 55.7, vut(), 0.4); dat(sfx, 56.3, ting(1760), 0.3); dat(sfx, 57.95, vai(0.5), 0.7); dat(sfx, 58.6, bop(), 0.9); dat(sfx, 58.65, vut(0.5), 0.6)
# bình minh
dat(sfx, 59.1, song(2.6), 0.3); dat(sfx, 59.2, chuong(1568), 0.3)
for k, t0 in enumerate((60.2, 60.5, 60.8)): dat(sfx, t0, tic(), 0.7)
dat(sfx, 61.3, ting(2093), 0.4); dat(sfx, 61.7, vut(), 0.45); dat(sfx, 63.1, dam(1.0), 0.6)
for k in range(7): dat(sfx, 65.2 + k * 0.38, buoc(), 0.45)
dat(sfx, 65.6, be(0.55, 340), 0.55); dat(sfx, 66.9, be(0.5, 300), 0.5); dat(sfx, 67.9, ting(1568), 0.35)

# ---------- trộn: giọng làm chuẩn, nhạc tự hạ khi có lời ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/voice08_nhanh.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
with wave.open("work/mix08_raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix08_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "work/mix08.wav"], check=True)
print("xong: work/mix08.wav")
