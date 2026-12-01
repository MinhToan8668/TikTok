"""Tổng hợp nhạc nền + hiệu ứng âm thanh cho video 01 bằng numpy (không dùng mẫu thu sẵn).
Chạy: python3 tao.py  → ghi nhac.wav, sfx.wav trong thư mục out/ cạnh video.
Mốc thời gian khớp bảng CANH trong phim01.js; đổi cảnh thì sửa danh sách CUES bên dưới."""
import numpy as np, wave, os, re, json

SR = 44100
# Các mốc trong file này viết theo bản dựng gốc (CU). Nếu có ../moc.js từ giong.py thì dồn theo mốc mới.
CU = None  # không còn dùng: mốc lấy thẳng từ moc.js qua hàm c(cảnh, u)
_m = re.search(r'window\.MOC = (\[[^\]]*\])', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'moc.js'), encoding='utf-8').read())
MOI = json.loads(_m.group(1))
def doi(t): return t
def c(i, u=0.0): return MOI[i] + (u * (MOI[i + 1] - MOI[i]) if i + 1 < len(MOI) else 0)   # thời điểm ở phần u (0..1) của cảnh i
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
nhac = np.zeros((N, 2)); P = 60 / 108  # một phách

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

doan(c(0), c(4), [Dm, Dm, Bb, A], 'nhun')                    # mở đầu nhún nhảy, giọng thứ
doan(c(4), c(7), [Dm, Gm, Dm, A], 'cang')                    # anh giáo làm ngược, tướng nổi giận, cá cược
dat(nhac, c(7), dem([38, 45, 50], c(8) - c(7), 1.5), 0.2)    # nửa đêm: nền trầm
for i in range(int((c(8) - c(7)) / (P * 2))): dat(nhac, c(7) + i * P * 2, kalimba(62 + (i % 2) * 3, 1.4), 0.12)
doan(c(8), c(9), [Dm, Dm, Gm, A], 'cang', 1.15)              # lời thách
dat(nhac, c(9), dem([45, 52, 57], c(10) - c(9), 1.0), 0.18)  # chờ cả ngày: gần như im
dat(nhac, c(10), dem([41, 48, 53, 57], c(11) - c(10), 2.5), 0.22); doan(c(10, 0.25), c(11), [F, C, Bb, C], 'nhun', 1.1)   # từng chiếc về: giọng trưởng
# cảnh 11 (bầu trời trống): im lặng, chỉ còn gió
doan(c(12), c(13), [Dm, Bb], 'nhe')                          # lời giải thích
for m in (38, 50, 53, 57): dat(nhac, c(13, 0.15), kalimba(m, 3.0), 0.3)   # hợp âm thứ ngân dài, kết lửng
dat(nhac, c(13), dem([38, 45, 50], MOI[14] - c(13), 0.8), 0.2)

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

def gio(dur): t = tg(dur); return on(dur, 120, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t)) * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
def bong_bong(dur):
    x = np.zeros(int(SR * dur))
    for _ in range(int(dur * 7)):
        i = rng.integers(0, len(x) - 4000); t = tg(0.07); x[i:i + len(t)] += np.sin(2 * np.pi * (500 + 2600 * t / 0.07) * t) * np.sin(np.pi * t / 0.07) * rng.uniform(0.2, 0.8)
    return x + on(dur, 40, 260) * 0.5
def cuoi(dur=1.3):
    x = np.zeros(int(SR * dur))
    for k in range(7): i = int(k * 0.16 * SR); t = tg(0.11); x[i:i + len(t)] += np.sin(2 * np.pi * (300 - k * 14) * t * (1 + 0.3 * np.sin(2 * np.pi * 30 * t))) * np.sin(np.pi * t / 0.11)
    return loc(x, 200, 2500)

sfx = np.zeros((N, 2)); L = lambda i: c(i + 1) - c(i)   # độ dài cảnh i
for i in range(1, 14): dat(sfx, c(i) - 0.18, vut(0.5), 0.45)                                   # mỗi lần đổi cảnh
def tan_dinh(i, a=0.0, b=1.0, am=0.3, pan=-0.2):                                               # tiếng bắn đinh tán rải trong cảnh
    t = c(i, a)
    while t < c(i, b) - 0.3: dat(sfx, t, dinh(), am, pan); t += 0.62
tan_dinh(0, 0.02, 0.9); dat(sfx, c(0, 0.05), keng(), 0.4, -0.2)                                # 1: bắt thép lên động cơ
dat(sfx, c(1), dong_co(L(1)), 0.6)                                                             # 2: đội hình, ba chiếc rơi
for k, u in enumerate((0.3, 0.52, 0.74)): dat(sfx, c(1, u), no(), 0.5, (k - 1) * 0.6); dat(sfx, c(1, u) + 0.2, roi(1.2), 0.3, (k - 1) * 0.6)
dat(sfx, c(2), de(L(2)), 0.035, 0.3)                                                           # 3: đêm, dế, phấn khoanh lỗ
for k in range(int(L(2) / 0.55)): dat(sfx, c(2, 0.03) + k * 0.55, phan(), 0.2, (k % 3 - 1) * 0.4)
tan_dinh(3, 0.1, 0.95, 0.3, 0.2)                                                               # 4: bắt thép lên cánh
dat(sfx, c(4, 0.08), keng(160, 0.8), 0.45, 0.3)                                                # 5: giật thép khỏi cánh, vác đi
for k in range(int(L(4) * 0.6 / 0.36)): dat(sfx, c(4, 0.12) + k * 0.36, buoc(), 0.45, 0.5 - k * 0.07)
dat(sfx, c(4, 0.74), keng(), 0.6, -0.2); tan_dinh(4, 0.8, 1.0)
dat(sfx, c(5), trong(), 0.7); dat(sfx, c(5, 0.2), hoi(1.4), 0.3); dat(sfx, c(5, 0.65), hoi(1.0), 0.2)   # 6: tím mặt
dat(sfx, c(6, 0.1), cuoi(), 0.3, 0.3); dat(sfx, c(6, 0.55), cuoi(1.1), 0.25, -0.2)             # 7: cười cá cược
for k in range(3): dat(sfx, c(6, 0.3) + k * 0.12, chuong(), 0.12, 0.2)
dat(sfx, c(7), de(L(7)), 0.04, 0.3); tan_dinh(7, 0.05, 0.95, 0.26)                             # 8: nửa đêm
for k in range(int(L(7) / 0.5)): dat(sfx, c(7) + k * 0.5, go(0.05, 1500 if k % 2 else 1200), 0.07)
dat(sfx, c(8, 0.3), dong_co(L(8) * 0.7, 70, 13), 0.5); dat(sfx, c(8, 0.5), vut(1.6, 0.6), 0.35)   # 9: máy bay cất cánh qua đầu
dat(sfx, c(9), gio(L(9)), 0.4)                                                                 # 10: chờ, gió
for k in range(int(L(9) / 0.5)): dat(sfx, c(9) + k * 0.5, go(0.05, 1500 if k % 2 else 1200), 0.09)
dat(sfx, c(10), dong_co(L(10) * 0.8, 58, 9), 0.4)                                              # 11: sáu chiếc về
for k in range(6): u = 0.42 + k * 0.095; dat(sfx, c(10, u) - 0.7, vut(0.8, 0.7), 0.3, (k % 2 - 0.5)); dat(sfx, c(10, u), ha_canh(), 0.6, (k % 2 - 0.5))
dat(sfx, c(11), gio(L(11)), 0.55)                                                              # 12: bầu trời trống
for k in range(int(L(12) / 0.5)): dat(sfx, c(12, 0.05) + k * 0.5, phan(), 0.14, 0.2)           # 13: lỗ đạn
dat(sfx, c(13), bong_bong(L(13)), 0.5); dat(sfx, c(13, 0.02), trong(), 0.5)                    # 14: đáy biển

def ghi(ten, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    os.makedirs(os.path.dirname(ten), exist_ok=True)
    with wave.open(ten, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
ghi(os.path.join(goc, 'nhac.wav'), nhac); ghi(os.path.join(goc, 'sfx.wav'), sfx)
