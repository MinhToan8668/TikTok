"""Tổng hợp nhạc nền + hiệu ứng âm thanh cho video 01 bằng numpy (không dùng mẫu thu sẵn).
Chạy: python3 tao.py  → ghi nhac.wav, sfx.wav trong thư mục out/ cạnh video.
Mốc thời gian khớp bảng CANH trong phim01.js; đổi cảnh thì sửa danh sách CUES bên dưới."""
import numpy as np, wave, os, re, json

SR = 44100
# Các mốc trong file này viết theo bản dựng gốc (CU). Nếu có ../moc.js từ giong.py thì dồn theo mốc mới.
CU = [0, 4.6, 10.0, 15.6, 25.6, 28.6, 32.0, 40.4, 44.6, 52.4, 62.6, 64.6, 69.8]
_m = re.search(r'window\.MOC = (\[[^\]]*\])', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'moc.js'), encoding='utf-8').read())
MOI = json.loads(_m.group(1)) if _m else CU
def doi(t): return float(np.interp(t, CU, MOI))
T = MOI[-1]
N = int(SR * T)
rng = np.random.default_rng(7)

def tg(dur): return np.arange(int(SR * dur)) / SR
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def loc(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def on(dur, lo=20, hi=18000): return loc(rng.standard_normal(int(SR * dur)), lo, hi)
def dat(buf, t0, x, am=1.0, pan=0.0):
    i = int(doi(t0) * SR)
    if i >= N or i < 0: return
    x = x[: N - i]; l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    buf[i:i + len(x), 0] += x * am * l * 1.414; buf[i:i + len(x), 1] += x * am * r * 1.414

# ── nhạc cụ ──
def marimba(m, dur=0.6):
    t = tg(dur); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 16)) * np.minimum(1, t * 400)
def kalimba(m, dur=1.2):
    t = tg(dur); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4) + 0.18 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 30)) * np.minimum(1, t * 600)
def bass(m, dur=0.5):
    t = tg(dur); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 4.5) * np.minimum(1, t * 200)
def lac(dur=0.08): t = tg(dur); return on(dur, 5000, 12000) * np.exp(-t * 55)
def go(dur=0.07, f=900): t = tg(dur); return np.sin(2 * np.pi * f * t) * np.exp(-t * 70)
def dem(notes, dur, vao=0.6):
    t = tg(dur); x = sum(sum(np.sin(2 * np.pi * hz(m) * k * t * (1 + d)) / k for k in (1, 2, 3, 4)) for m in notes for d in (-0.003, 0.003))
    return loc(x, 60, 1800) * np.minimum(1, t / vao) * np.minimum(1, (dur - t) / 0.8) / len(notes)

Dm, Bb, A, F, C, Gm = [50, 53, 57], [46, 50, 53], [45, 49, 52], [53, 57, 60], [48, 52, 55], [43, 46, 50]
nhac = np.zeros((N, 2)); P = 60 / 104  # một phách

def doan(t0, t1, hop_am, kieu, am=1.0):
    """Chơi vòng hợp âm (mỗi hợp âm một ô 4 phách) từ t0 tới t1."""
    o = 0
    while t0 + o * 4 * P < t1 - 0.05:
        h = hop_am[o % len(hop_am)]; tb = t0 + o * 4 * P
        for ph in range(8):
            t = tb + ph * P / 2
            if t >= t1: break
            if kieu == 'nhun':
                n = [h[0] + 12, h[2] + 12, h[0] + 24, h[2] + 12, h[1] + 12, h[2] + 12, h[0] + 24, h[1] + 24][ph]
                dat(nhac, t, marimba(n), 0.26 * am, pan=(ph % 2) * 0.5 - 0.25)
                if ph in (0, 3, 4): dat(nhac, t, bass(h[0] - 12), 0.42 * am)
                if ph % 2: dat(nhac, t, lac(), 0.1 * am, pan=0.4)
            elif kieu == 'cang':
                dat(nhac, t, go(f=700 if ph % 4 else 1050), 0.09 * am, pan=-0.3)
                if ph % 2 == 0: dat(nhac, t, bass(h[0] - 12, 0.4), 0.3 * am)
                if ph in (0, 5): dat(nhac, t, marimba(h[0], 0.9), 0.16 * am)
            elif kieu == 'nhe':
                n = [h[0] + 12, h[1] + 12, h[2] + 12, h[0] + 24, h[2] + 12, h[1] + 12, h[2] + 12, h[1] + 24][ph]
                dat(nhac, t, kalimba(n), 0.22 * am, pan=(ph % 3) * 0.3 - 0.3)
                if ph == 0: dat(nhac, t, bass(h[0] - 12, 1.2), 0.22 * am)
        o += 1

doan(0.0, 28.5, [Dm, Dm, Bb, A], 'nhun')                              # mở đầu nhún nhảy, giọng thứ
for i, m in enumerate([62, 65, 69, 67, 65, 62, 60, 62]): dat(nhac, 4.6 + i * P * 1.5 + 9.3, marimba(m + 12, 0.9), 0.2)
doan(28.6, 44.5, [Dm, Dm, Gm, A], 'cang')                             # căng dần
dat(nhac, 28.6, dem([38, 45, 50], 16.0, 3.0), 0.16)
dat(nhac, 44.6, dem([46, 53, 58, 62], 6.7, 4.5), 0.035)                 # dâng lên rồi cắt
for i in range(8): dat(nhac, 44.8 + i * 0.84, kalimba(58 + (i % 3) * 5, 0.8), 0.07)
# 51.3 → 52.4 im lặng: "the room goes silent"
doan(52.4, 62.5, [F, C, Dm, Bb], 'nhe')                               # giải thích, nhẹ
doan(62.6, 68.1, [F, C, Bb, C], 'nhun', 1.1)                          # kết, giọng trưởng
for m in (41, 53, 57, 60, 65, 69): dat(nhac, 68.2, kalimba(m, 1.6), 0.3)
dat(nhac, 68.2, dem([53, 57, 60], 1.6, 0.05), 0.2)

# ── hiệu ứng ──
def vut(dur=0.5, cao=1.0):
    t = tg(dur); e = np.sin(np.pi * t / dur) ** 2; return loc(rng.standard_normal(len(t)), 200, 2400 * cao) * e + 0.1 * np.sin(2 * np.pi * (250 + 700 * t / dur) * cao * t) * e
def keng(goc=210, dur=1.2):
    t = tg(dur); return sum(np.sin(2 * np.pi * goc * k * t) * np.exp(-t * (4 + i * 2)) / (i + 1) for i, k in enumerate((1, 2.76, 5.4, 8.93))) + on(dur, 1500, 9000) * np.exp(-t * 60) * 0.6
def xich(dur):
    x = np.zeros(int(SR * dur))
    for _ in range(int(dur * 16)):
        i = rng.integers(0, len(x) - 600); t = tg(0.012); x[i:i + len(t)] += np.sin(2 * np.pi * rng.uniform(2800, 5200) * t) * np.exp(-t * 300) * rng.uniform(0.3, 1)
    return x
def dong_co(dur, goc=62, rung=11):
    t = tg(dur); x = sum(np.sin(2 * np.pi * goc * k * t + 0.4 * np.sin(2 * np.pi * rung * t)) / k for k in range(1, 9))
    return (loc(x, 40, 900) * (0.75 + 0.25 * np.sin(2 * np.pi * rung * t)) * 0.25 + on(dur, 150, 900) * 0.25) * np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5)
def no(dur=1.4):
    t = tg(dur); return on(dur, 30, 500) * np.exp(-t * 3.2) + np.sin(2 * np.pi * (70 - 25 * t) * t) * np.exp(-t * 4)
def roi(dur=1.6):
    t = tg(dur); f = 1700 * (1 - t / dur) ** 1.3 + 260; return np.sin(2 * np.pi * np.cumsum(f) / SR + 0.3 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / dur) ** 0.5 * 0.5
def de(dur):
    t = tg(dur); return np.sin(2 * np.pi * 4600 * t) * (np.sin(2 * np.pi * 32 * t) > 0.3) * (np.sin(2 * np.pi * 0.9 * t + rng.uniform(0, 6)) > 0.2) * 0.5
def phan(dur=0.16): t = tg(dur); return on(dur, 1800, 7000) * np.sin(np.pi * t / dur) ** 0.6
def dinh():
    x = np.zeros(int(SR * 0.4))
    for k in range(7): i = int(k * 0.045 * SR); t = tg(0.03); x[i:i + len(t)] += (rng.standard_normal(len(t)) * np.exp(-t * 180) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90))
    return x
def buoc(): t = tg(0.12); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 34) + on(0.12, 800, 3000) * np.exp(-t * 80) * 0.15
def hoi(dur=1.1): t = tg(dur); return on(dur, 3500, 14000) * np.minimum(1, t / 0.05) * np.exp(-t * 2.4)
def trong(): t = tg(1.2); return np.sin(2 * np.pi * (82 - 14 * t) * t) * np.exp(-t * 4) + on(1.2, 60, 400) * np.exp(-t * 14) * 0.5
def bip(f=1250): t = tg(0.03); return np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.03)
def chuong(): t = tg(1.0); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-t * 5)
def coi(): t = tg(0.4); return loc(np.sign(np.sin(2 * np.pi * 150 * t)), 100, 1600) * np.minimum(1, (0.4 - t) / 0.05) * 0.5
def ha_canh():
    t = tg(0.5); x = np.sin(2 * np.pi * 62 * t) * np.exp(-t * 12); k = tg(0.1); x[: len(k)] += np.sin(2 * np.pi * (2600 - 7000 * k) * k) * np.exp(-k * 25) * 0.35; return x

sfx = np.zeros((N, 2))
for t0 in (4.6, 10.0, 15.6, 25.6, 28.6, 32.0, 40.4, 44.6, 52.4, 62.6, 64.6): dat(sfx, t0 - 0.18, vut(0.5), 0.5)   # mỗi lần đổi cảnh
dat(sfx, 0.2, xich(2.5), 0.22, -0.3); dat(sfx, 2.85, keng(), 0.6, -0.2)                                          # 1: thép hạ xuống động cơ
dat(sfx, 4.6, dong_co(5.4), 0.6)                                                                                  # 2: đội hình
for i, t0 in enumerate((5.9, 7.0, 8.1)): dat(sfx, t0, no(), 0.5, (i - 1) * 0.6); dat(sfx, t0 + 0.2, roi(1.5), 0.3, (i - 1) * 0.6)
dat(sfx, 10.0, dong_co(5.6, 48, 17), 0.85); dat(sfx, 14.9, keng(120, 0.6), 0.3)                                   # 3: chạy đà nặng nề
dat(sfx, 15.6, de(13.0), 0.035, 0.3)                                                                              # 4-5: đêm, dế kêu
for i in range(13): dat(sfx, 16.4 + i * 0.52, phan(), 0.2, (i % 3 - 1) * 0.4)
for t0 in (25.9, 26.5, 27.1, 27.7): dat(sfx, t0, dinh(), 0.3, 0.2)
for i in range(12): dat(sfx, 28.9 + i * 0.24, phan(0.2), 0.3, -0.2)                                               # 6: gạch chéo trên bảng
for i in range(6): dat(sfx, 32.2 + i * 0.36, buoc(), 0.5, 0.5 - i * 0.12)                                         # 7: bước vào
for i in range(10): dat(sfx, 35.4 + i * 0.31, go(0.05, 1500 if i % 2 else 1200), 0.1)                             #    đồng hồ tích tắc
dat(sfx, 40.4, trong(), 0.7); dat(sfx, 40.9, hoi(1.4), 0.3); dat(sfx, 42.6, hoi(1.2), 0.22)                       # 8: tím mặt
dat(sfx, 47.4, vut(1.6, 0.6), 0.3)                                                                                # 9: bay lên
for i in range(30): dat(sfx, 52.7 + i * 0.09, bip(1100 + (i % 5) * 90), 0.1, (i % 7 - 3) * 0.2)                   # 10: chấm đạn
dat(sfx, 55.5, dong_co(7.0, 70, 12), 0.3); dat(sfx, 57.2, chuong(), 0.3, 0.3)
dat(sfx, 58.3, no(1.0), 0.45, -0.3); dat(sfx, 58.6, roi(2.2), 0.4, -0.3); dat(sfx, 60.2, coi(), 0.3)
dat(sfx, 62.7, xich(0.9), 0.2); dat(sfx, 63.6, keng(), 0.6)                                                        # 11: thép lên động cơ
for i, t0 in enumerate((66.3, 67.1, 68.0)): dat(sfx, t0 - 0.9, vut(0.9, 0.7), 0.4, (i - 1) * 0.5); dat(sfx, t0, ha_canh(), 0.7, (i - 1) * 0.5)

def ghi(ten, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    os.makedirs(os.path.dirname(ten), exist_ok=True)
    with wave.open(ten, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
ghi(os.path.join(goc, 'nhac.wav'), nhac); ghi(os.path.join(goc, 'sfx.wav'), sfx)
