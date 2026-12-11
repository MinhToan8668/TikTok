"""Nhạc nền + hiệu ứng cho phim 13 "The Stolen Smile" (vụ trộm Mona Lisa), trộn dưới giọng ElevenLabs work/voice13.wav.
Phim dựng thẳng theo giọng này nên mốc thời gian là giây thật (không cần map). Nhạc: kiểu "rón rén ăn trộm" (giọng thứ,
bass đi bộ, marimba gảy), bung vui ở đoạn đám đông, im ở hai câu chốt. Dùng: python3 am13.py → work/mix13.wav (-14 LUFS)."""
import subprocess, numpy as np, wave, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blender')); import canh13
SR = 48000; DUR = 58.6; N = int(DUR * SR); rng = np.random.default_rng(13)
M = lambda t: t
tg = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def loc(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (f / hi) ** 6)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 6)); return np.fft.irfft(X, len(x))
on = lambda d, lo=20, hi=16000: loc(rng.standard_normal(int(d * SR)), lo, hi)
def dat(buf, t0, x, am=1.0, goc=False):
    i = int((t0 if goc else M(t0)) * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[: j - i] * am

# ---------- nhạc cụ ----------
def marimba(m, d=0.5): t = tg(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 8) * (1 - np.exp(-t * 600))
def bass(m, d=0.4): t = tg(d); f = hz(m); return loc(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t), 30, 700) * np.exp(-t * 6) * (1 - np.exp(-t * 300))
def lac(d=0.06): t = tg(d); return on(d, 5000, 12000) * np.exp(-t * 60)
def bop(): t = tg(0.1); return on(0.1, 700, 4000) * np.exp(-t * 55) + 0.6 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 60)
def trong(): t = tg(0.3); return np.sin(2 * np.pi * (52 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 12)

music = np.zeros(N)
BPM = 112; beat = 60 / BPM; bar = 4 * beat
LEN = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (40, [56, 59, 64])]          # Am F G E: rón rén
VUI = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]          # C Am F G: rộn ràng
MOT_LEN = [[69, None, 72, None, 71, None, 69, None], [65, None, 69, None, 67, 65, None, None], [67, None, 71, None, 74, None, 71, None], [68, None, 71, None, 76, None, 74, None]]
MOT_VUI = [[72, None, 76, 79, None, 76, 72, None], [69, None, 72, 76, None, 72, 69, None], [65, None, 69, 72, None, 69, 77, None], [67, None, 71, 74, None, 79, 74, None]]
def khuc(t0, t1, am=1.0, vui=False, thua=False):
    t = t0; i = 0; PROG, MOT = (VUI, MOT_VUI) if vui else (LEN, MOT_LEN)
    while t < t1 - 0.05:
        root, ch = PROG[i % 4]
        for k in range(4):
            if t + k * beat >= t1: break
            dat(music, t + k * beat, bass(root + [0, 7, 12, 7][k]), 0.55 * am, True)          # bass đi bộ
            if not thua and k in (1, 3): dat(music, t + k * beat, sum(marimba(n, 0.2) for n in ch) / 3, 0.3 * am, True)
            if vui and k in (0, 2): dat(music, t + k * beat, trong(), 0.3 * am, True)
        for k, n in enumerate(MOT[i % 4]):
            if t + k * beat / 2 >= t1: break
            if not thua: dat(music, t + k * beat / 2, lac(), 0.1 * am, True)
            if n and (not thua or k % 4 == 0): dat(music, t + k * beat / 2, marimba(n, 0.3), 0.4 * am, True)
        t += bar; i += 1
khuc(0.0, 19.3, 0.9); khuc(19.3, 27.85, 0.7, thua=True); khuc(29.85, 40.0, 0.95, vui=True); khuc(40.0, 50.65, 0.8); khuc(50.65, 54.5, 0.9, vui=True)
for a, b in ((27.6, 27.85), (54.3, 54.6)):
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
def quet(d=0.5): t = tg(d); return on(d, 1500, 7000) * np.sin(np.pi * t / d) ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))   # chổi quét
def tui(): t = tg(0.25); return loc(rng.standard_normal(len(t)), 60, 900) * np.exp(-t * 18) * 1.4 + on(0.25, 1500, 6000) * np.exp(-t * 30) * 0.4   # túi rác rơi
def lon(): t = tg(0.6); return (np.sin(2 * np.pi * 1900 * t) + 0.6 * np.sin(2 * np.pi * 3100 * t)) * np.exp(-t * 14) * (np.abs(np.sin(2 * np.pi * 9 * t)) ** 0.3)   # lon kim loại lăn
def chup(): t = tg(0.12); return on(0.12, 2500, 9000) * np.exp(-t * 60)
def ken(d=1.2, f0=60): t = tg(d); return loc(rng.standard_normal(len(t)), 40, 400) * (0.5 + 0.5 * np.sin(2 * np.pi * (f0 + 30 * t) * t)) * np.sin(np.pi * t / d) ** 1.5   # băng rên trầm
def nut(): t = tg(0.35); return (on(0.35, 1500, 9000) * np.exp(-t * 25) + np.sin(2 * np.pi * (900 - 600 * t) * t) * np.exp(-t * 18) * 0.5)   # tiếng nứt chát
def ping(f=2400): t = tg(1.2); return np.sin(2 * np.pi * (f - 900 * t) * t) * np.exp(-t * 4) * 0.6   # băng "hát": tiếng pew trượt dài
def tom(): t = tg(1.6); return on(1.6, 120, 6000) * np.exp(-t * 3) * np.minimum(1, t * 60) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 5)   # rơi xuống nước
def bong(f=392): t = tg(3.0); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k * 0.6)) for k, a in ((1, 1), (2.0, 0.5), (2.76, 0.35), (5.4, 0.2)))   # chuông đồng
def meo(): t = tg(0.7); f = 700 + 300 * np.sin(np.pi * t / 0.7); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.7) * 0.5
def go(): t = tg(0.12); return loc(rng.standard_normal(len(t)), 150, 1400) * np.exp(-t * 45) + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 50)   # gõ cửa gỗ
def ri_ram(d): t = tg(d); return loc(rng.standard_normal(len(t)), 250, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t)) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)   # đám đông xì xào
def giay(d=0.35): t = tg(d); return on(d, 2000, 8000) * (np.abs(np.sin(2 * np.pi * 14 * t)) ** 2) * np.sin(np.pi * t / d)   # giấy báo sột soạt
def khoa(): t = tg(0.5); return (np.sin(2 * np.pi * 2600 * t) + 0.7 * np.sin(2 * np.pi * 3700 * t)) * np.exp(-t * 18) * 0.6 + on(0.5, 3000, 9000) * np.exp(-t * 30) * 0.3   # còng sắt
def ta_da(): return sum(marimba(n, 1.2) for n in (72, 76, 79, 84)) / 2
def hoi(): t = tg(0.35); return on(0.35, 600, 3500) * np.sin(np.pi * t / 0.35) * 0.6   # hít hơi hoảng hốt
for sh in canh13.SHOTS[1:]: dat(sfx, sh['t0'] - 0.15, vut(0.4), 0.3)
for t0, t1 in ((0.0, 2.6), (2.6, 4.5), (17.55, 19.3), (19.3, 21.55), (49.85, 50.65)):
    t = t0 + 0.1
    while t < t1: dat(sfx, t, buoc(), 0.55); t += 0.45
dat(sfx, 11.4, cua(0.9), 0.3); dat(sfx, 12.6, keng(1200, 0.4), 0.25)      # cửa khoá, tiếng chìa
dat(sfx, 14.2, vai(0.6), 0.4); dat(sfx, 16.5, vai(0.7), 0.5)               # nhấc tranh, nhét dưới áo
dat(sfx, 18.0, cua(1.0), 0.45); dat(sfx, 22.0, hoi(), 0.6); dat(sfx, 22.3, ting(1046), 0.25)
dat(sfx, 27.3, keng(700, 0.6), 0.35); dat(sfx, 28.0, khoa(), 0.45)          # "She wasn't." + xích cửa
dat(sfx, 29.9, ri_ram(4.0), 0.5); dat(sfx, 33.9, ri_ram(3.5), 0.45); dat(sfx, 34.4, hoi(), 0.4)
dat(sfx, 37.5, giay(0.4), 0.6); dat(sfx, 38.6, giay(0.35), 0.5); dat(sfx, 40.2, tic(), 0.5); dat(sfx, 42.3, hoi(), 0.5)
dat(sfx, 44.0, cua(0.8), 0.3); dat(sfx, 44.6, meo(), 0.25)
for k in range(3): dat(sfx, 48.3 + k * 0.32, go(), 0.9)
dat(sfx, 52.2, chup(), 0.4); dat(sfx, 53.2, khoa(), 0.7); dat(sfx, 53.5, coi(0.3, 700), 0.35)
dat(sfx, 55.0, ri_ram(1.8), 0.35); dat(sfx, 57.35, ta_da(), 0.55); dat(sfx, 57.6, ting(1568), 0.3)

# ---------- trộn: giọng làm chuẩn, nhạc tự hạ khi có lời ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/voice13.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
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
with wave.open("work/mix13_raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "work/mix13_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR), "work/mix13.wav"], check=True)
print("xong: work/mix13.wav")
