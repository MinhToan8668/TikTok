"""Nhạc nền + hiệu ứng cho phim 14 "Kentucky for Christmas", trộn dưới giọng ElevenLabs work/voice14.wav.
Nhạc: vui kiểu Giáng sinh tự viết (chuông leng keng, glockenspiel, bass nảy), không dùng bài có bản quyền; im lặng ở
câu chốt rồi "ta-da". Mốc thời gian là giây thật của giọng (khớp SHOT trong web/phim14.js).
Dùng: python3 am14.py → work/mix14.wav (-14 LUFS, nhạc tự hạ khi có lời)."""
import subprocess, numpy as np, wave
SR = 48000; DUR = 48.0; N = int(DUR * SR); rng = np.random.default_rng(14)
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
def glock(m, d=0.8): t = tg(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 12)) * np.exp(-t * 4.5) * (1 - np.exp(-t * 800))
def bass(m, d=0.35): t = tg(d); f = hz(m); return loc(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t), 30, 800) * np.exp(-t * 7) * (1 - np.exp(-t * 300))
def leng(d=0.18): t = tg(d); return sum(np.sin(2 * np.pi * f * t) for f in (5200, 6900, 8300)) * np.exp(-t * 28) * 0.3 + on(d, 6000, 12000) * np.exp(-t * 40) * 0.5   # chuông lục lạc
def piano(ch, d=0.5): t = tg(d); return sum(np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 5) for m in ch) / len(ch) * (1 - np.exp(-t * 500))
music = np.zeros(N)
BPM = 132; beat = 60 / BPM; bar = 4 * beat
TIEN = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]           # C Am F G
GIAI = [[76, 76, 76, None, 76, 76, 76, None], [76, 79, 72, 74, 76, None, None, None], [77, 77, 77, 77, 77, 76, 76, 76], [76, 74, 74, 76, 74, None, 79, None]]
LO = [(50, [62, 65, 69]), (43, [55, 59, 62]), (48, [60, 64, 67]), (45, [57, 60, 64])]            # Dm G C Am: tiệm trống buồn
def khuc(t0, t1, am=1.0, buon=False, giai=True):
    t = t0; i = 0; P = LO if buon else TIEN
    while t < t1 - 0.05:
        root, ch = P[i % 4]
        for k in range(4):
            if t + k * beat >= t1: break
            dat(music, t + k * beat, bass(root + [0, 7, 12, 7][k] - (12 if buon else 0)), 0.5 * am)
            if k in (1, 3): dat(music, t + k * beat, piano(ch, 0.3), 0.28 * am)
            if not buon: dat(music, t + k * beat, leng(), 0.22 * am); dat(music, t + k * beat + beat / 2, leng(0.1), 0.12 * am)
        if giai:
            for k, n in enumerate(GIAI[i % 4] if not buon else [n - 12 if n else None for n in GIAI[i % 4]]):
                if t + k * beat / 2 >= t1: break
                if n and (not buon or k % 2 == 0): dat(music, t + k * beat / 2, glock(n, 0.5), 0.32 * am)
        t += bar; i += 1
khuc(0.0, 14.75, 0.9); khuc(14.75, 17.35, 0.7, buon=True); khuc(17.35, 26.45, 0.65, buon=True, giai=False)
khuc(26.45, 35.35, 1.0); khuc(35.35, 43.85, 0.95); khuc(43.85, 45.55, 0.7, giai=False)
i, j = int(45.4 * SR), int(45.7 * SR); music[i:j] *= np.linspace(1, 0, j - i); music[j:int(46.4 * SR)] = 0   # im trước câu chốt

# ---------- hiệu ứng ----------
sfx = np.zeros(N)
def vut(d=0.4): t = tg(d); return np.sin(np.pi * t / d) ** 2 * loc(rng.standard_normal(len(t)), 300, 7000)
def chuong(f=1568, d=1.6): t = tg(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.0 + k)) for k, a in ((1, 1), (2.0, 0.45), (2.76, 0.3), (5.4, 0.15)))
def gio(d): t = tg(d); return loc(rng.standard_normal(len(t)), 200, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t)) * np.sin(np.pi * t / d) ** 1.2   # gió hú
def ding(): t = tg(1.0); return (np.sin(2 * np.pi * 2093 * t) + 0.4 * np.sin(2 * np.pi * 3136 * t)) * np.exp(-t * 4.5)
def reo(d): t = tg(d); f = 1400 + 300 * (np.sin(2 * np.pi * 20 * t) > 0); return np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(2 * np.pi * 2.5 * t) > -0.2) * 0.5   # chuông điện thoại cổ
def jingle():   # nhạc hiệu TV: bốn nốt đi lên
    x = np.zeros(int(1.5 * SR))
    for k, n in enumerate((72, 76, 79, 84)): dat(x, k * 0.16, glock(n, 0.9), 0.6)
    return x
def ho(d=1.5): t = tg(d); return loc(rng.standard_normal(len(t)), 300, 3000) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * 0.8   # đám đông reo
def buoc(): t = tg(0.1); return np.sin(2 * np.pi * 120 * t) * np.exp(-t * 40) + on(0.1, 800, 3000) * np.exp(-t * 80) * 0.25
def dam_tuyet(): t = tg(0.15); return on(0.15, 400, 3000) * np.exp(-t * 30)   # dậm chân trên tuyết
def poof(): t = tg(0.5); return on(0.5, 800, 8000) * np.exp(-t * 9) + chuong(2637, 0.5)[: len(t)] * 0.3
def ta_da(): return sum(glock(n, 1.4) for n in (72, 76, 79, 84)) / 2
def tem(): t = tg(0.2); return loc(rng.standard_normal(len(t)), 80, 1200) * np.exp(-t * 25) * 1.5   # đóng dấu
def lau(d): t = tg(d); return on(d, 1500, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.5 * t))) * 0.5   # khăn lau quầy
SHOT = [0.0, 5.35, 8.85, 14.75, 17.35, 22.95, 26.45, 28.25, 33.45, 35.35, 38.35, 40.75, 43.85]
for t0 in SHOT[1:]: dat(sfx, t0 - 0.12, vut(0.35), 0.25)
dat(sfx, 0.05, chuong(1568), 0.35); dat(sfx, 0.4, chuong(2093), 0.25)                  # chuông cửa tiệm
t = 0.3
while t < 5.2: dat(sfx, t, dam_tuyet(), 0.35); t += 0.31
dat(sfx, 5.5, lau(3.0), 0.4)
t = 8.95
while t < 14.6: dat(sfx, t, buoc(), 0.45); t += 0.21
dat(sfx, 12.85, tem(), 0.8); dat(sfx, 13.65, tem(), 0.8)
dat(sfx, 14.8, gio(2.5), 0.6)                                                           # cỏ lăn trong gió
t = 17.4
while t < 19.7: dat(sfx, t, buoc(), 0.5); t += 0.4
dat(sfx, 17.45, chuong(1568, 1.2), 0.3)
dat(sfx, 25.85, ding(), 0.75)                                                           # bóng đèn bật
dat(sfx, 28.3, jingle(), 0.55); dat(sfx, 32.15, jingle(), 0.6)
dat(sfx, 34.65, ho(1.6), 0.7)                                                           # "yes!" cả nhà reo
dat(sfx, 35.4, reo(2.8), 0.32); dat(sfx, 37.15, tem(), 0.8)
dat(sfx, 39.35, poof(), 0.7)
dat(sfx, 41.75, chuong(2093, 1.0), 0.35)
dat(sfx, 45.65, ta_da(), 0.6); dat(sfx, 45.75, chuong(3136, 1.0), 0.3)

# ---------- trộn: giọng làm chuẩn, nhạc tự hạ khi có lời ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/voice14.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
def tb(x, k): c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k - k // 2)])); return (c[k:k + len(x)] - c[:len(x)]) / k
k = int(0.02 * SR); env = np.sqrt(np.maximum(tb(voice ** 2, k), 0)); gate = env > 0.25 * np.percentile(env, 90)
vref = np.sqrt(np.mean(voice[gate] ** 2))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
music *= vref * 10 ** (-11 / 20) / rms(music)
sm = int(0.25 * SR); duck = 1 - 0.5 * np.clip(tb(gate.astype(float), sm), 0, 1); music *= duck
sfx *= vref * 10 ** (-9 / 20) / rms(sfx); pk = np.abs(sfx).max(); vpk = np.abs(voice).max()
if pk > 0.8 * vpk: sfx *= 0.8 * vpk / pk
tt = np.arange(N) / SR; music *= np.minimum(1, tt / 0.3) * np.minimum(1, (DUR - tt) / 0.6)
mix = voice + music + sfx
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x[gate] ** 2)) + 1e-12)
print(f"khi có lời: giọng {db(voice):.1f} dBFS, nhạc {db(music) - db(voice):+.1f} dB, hiệu ứng {db(sfx) - db(voice):+.1f} dB")
st = np.stack([mix, mix], 1); st = (np.clip(st / max(1.0, np.abs(st).max()), -1, 1) * 32767).astype(np.int16)
with wave.open("work/mix14_raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix14_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "work/mix14.wav"], check=True)
print("xong: work/mix14.wav")
