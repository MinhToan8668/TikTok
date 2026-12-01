"""Tổng hợp nhạc nền + hiệu ứng âm thanh cho video 04 (The band that marched badly) bằng numpy (không dùng mẫu thu sẵn).
Chạy: python3 tao.py  → ghi nhac.wav, sfx.wav trong thư mục out/ cạnh video.
Mốc thời gian khớp bảng CANH trong phim01.js; đổi cảnh thì sửa danh sách CUES bên dưới."""
import numpy as np, wave, os, re, json

SR = 44100
# Các mốc trong file này viết theo bản dựng gốc (CU). Nếu có ../moc.js từ giong.py thì dồn theo mốc mới.
CU = None  # không còn dùng: mốc lấy thẳng từ moc.js qua hàm c(cảnh, u)
_m = re.search(r'window\.MOC = (\[[^\]]*\])', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'moc4.js'), encoding='utf-8').read())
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


F_, C_, Bb, Dm, Gm, A_ = [53, 57, 60], [48, 52, 55], [46, 50, 53], [50, 53, 57], [43, 46, 50], [45, 49, 52]
nhac = np.zeros((N, 2)); P = 0.5   # một phách = một bước chân (hình nhún theo |sin(2πt)|, chạm đất mỗi 0,5 giây)
def trong_con(): t = tg(0.12); return on(0.12, 1800, 9000) * np.exp(-t * 45) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 60)
def trong_cai(): t = tg(0.35); return np.sin(2 * np.pi * (95 - 80 * t) * t) * np.exp(-t * 11) + on(0.35, 40, 200) * np.exp(-t * 30) * 0.5
def ken(m, dur=0.22): t = tg(dur); f = hz(m); return loc(sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)), 200, 4000) * np.minimum(1, t * 60) * np.exp(-t * 5)
def hanh_khuc(t0, t1, hop_am, am=1.0, deu=True):
    """Hành khúc 2/4: trống cái phách 1, trống con phách 2, kèn và tuba. deu=False thì lệch nhịp (ban của anh ta)."""
    o = 0; t0 = np.ceil(t0 / P) * P
    while t0 + o * 4 * P < t1 - 0.1:
        h = hop_am[o % len(hop_am)]; tb = t0 + o * 4 * P
        for ph in range(4):
            t = tb + ph * P
            if t >= t1: break
            le = (0 if deu else rng.uniform(-0.09, 0.09))
            dat(nhac, t + le, bass(h[0] - 12 if ph % 2 == 0 else h[2] - 12, 0.4), 0.42 * am)
            dat(nhac, t + (0 if deu else rng.uniform(-0.07, 0.07)), trong_cai() if ph % 2 == 0 else trong_con(), (0.5 if ph % 2 == 0 else 0.3) * am, 0.2)
            if ph % 2: dat(nhac, t + P / 2 + (0 if deu else rng.uniform(-0.1, 0.1)), trong_con(), 0.2 * am, 0.3)
            mel = [h[0] + 12, h[1] + 12, h[2] + 12, h[1] + 12][ph]
            dat(nhac, t + le, ken(mel + (0 if deu else rng.integers(-1, 2))), 0.16 * am, -0.3); dat(nhac, t + P / 2 + le, ken(h[2] + 12 if ph % 2 else h[0] + 24, 0.16), 0.11 * am, -0.3)
        o += 1

hanh_khuc(c(0), c(2), [F_, C_, Bb, C_], 0.85, deu=False)      # mở đầu: ban của anh ta, lệch nhịp
hanh_khuc(c(2), c(3), [F_, Bb, C_, F_], 1.0)                  # ban hoàn hảo, đều tăm tắp
hanh_khuc(c(3), c(6), [F_, C_, Bb, C_], 0.8, deu=False)       # bao mèo, thị trưởng hỏi, màn dạo đầu
hanh_khuc(c(6), c(8), [F_, Bb, C_, F_], 1.05)                 # Boom. Boom. Boom.
dat(nhac, c(7), dem([41, 48], MOI[9] - c(7), 3.0), 0.16)      # tiếng nền trầm dâng dần từ lúc lan can rung
for i in range(int((c(8, 0.42) - c(8)) / 0.6)): dat(nhac, c(8) + i * 0.6, kalimba([65, 69, 72, 77][i % 4], 0.9), 0.2)   # xích đu: nhẹ nhàng
hanh_khuc(c(8, 0.42), c(11), [Dm, Gm, A_, Dm], 1.1)           # chuyển sang giọng thứ, vẫn đều
hanh_khuc(c(11), c(12), [A_], 1.2)                            # một hợp âm treo
# cảnh cuối: im bặt, chỉ còn hiệu ứng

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


def go_ran(dur=0.7): t = tg(dur); return loc(np.sign(np.sin(2 * np.pi * (60 + 40 * np.sin(2 * np.pi * 3 * t)) * t)), 80, 1400) * np.sin(np.pi * t / dur) * 0.6
def la_o(dur): t = tg(dur); return loc(rng.standard_normal(len(t)), 150, 520) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * t)) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4)
def reo(dur): t = tg(dur); return loc(rng.standard_normal(len(t)), 900, 5200) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t + np.sin(t * 3))) * np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.5)
def u_u(dur, goc=118): t = tg(dur); return (np.sin(2 * np.pi * goc * t) + 0.5 * np.sin(2 * np.pi * goc * 2.01 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * (t / dur) ** 1.5
def coi_tut(dur=1.3): t = tg(dur); f = 1900 * (1 - t / dur) ** 1.6 + 240; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.4 * 0.6
def tom(dur=1.4): t = tg(dur); return on(dur, 300, 7000) * np.exp(-t * 3.5) * np.minimum(1, t * 30) + np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 6) * 0.8
def chap_choe(dur=1.6): t = tg(dur); return on(dur, 3000, 14000) * np.exp(-t * 3.2)
def bop(): t = tg(0.09); return on(0.09, 700, 4000) * np.exp(-t * 55) + np.sin(2 * np.pi * 260 * t) * np.exp(-t * 70) * 0.6

sfx = np.zeros((N, 2)); L = lambda i: MOI[i + 1] - MOI[i]
for i in range(1, 12): dat(sfx, c(i) - 0.18, vut(0.5), 0.35)
def buoc_deu(i, a=0.0, b=1.0, am=0.5):                                             # tiếng ủng nện đều, đúng nhịp hình
    t = np.ceil(c(i, a) / P) * P
    while t < c(i, b): dat(sfx, t, trong_cai(), am); dat(sfx, t, on(0.08, 200, 1500) * np.exp(-tg(0.08) * 60), am * 0.6); t += P
for u in (0.25, 0.7): dat(sfx, c(0, u), bop(), 0.7, 0.2)                           # 1: gậy quất
dat(sfx, c(1), gio(L(1)), 0.3); dat(sfx, c(1, 0.6), reo(L(1) * 0.4), 0.12)         # 2: hẻm núi, gió
buoc_deu(2, 0, 0.6, 0.45)                                                          # 3: ban hoàn hảo
t = c(3, 0.1)
while t < c(3, 0.95): dat(sfx, t, bop(), 0.6, rng.uniform(-0.5, 0.5)); t += 0.9    # 4: quất liên tục
dat(sfx, c(5, 0.35), la_o(L(5) * 0.55), 0.5); dat(sfx, c(5, 0.5), vut(0.7, 1.3), 0.5, 0.4); dat(sfx, c(5, 0.62), bop(), 0.5, 0.5)   # 6: la ó, giày bay
for k in range(int(L(5) * 0.5 / 0.37)): dat(sfx, c(5) + k * 0.37 + rng.uniform(-0.06, 0.06), buoc(), 0.3, rng.uniform(-0.4, 0.4))
buoc_deu(6, 0, 1, 0.7); dat(sfx, c(6, 0.6), reo(L(6) * 0.4), 0.3)                  # 7: Boom. Boom. Boom.
buoc_deu(7, 0, 1, 0.45); dat(sfx, c(7), u_u(MOI[9] - c(7)), 0.5)                   # 8: lan can rung, kéo dài sang cảnh sau
for k in range(int(L(8) * 0.4 / 0.92)): dat(sfx, c(8, 0.02) + k * 0.92, go_ran(0.6), 0.25, 0.3)   # 9: xích đu kẽo kẹt
buoc_deu(8, 0.42, 1, 0.75)
for i in (9, 10, 11): buoc_deu(i, 0, 1, 0.85)                                      # 10-12: vẫn giữ nhịp
t = c(9)
while t < c(12): dat(sfx, t, go_ran(0.8), 0.4, rng.uniform(-0.5, 0.5)); t += 1.05  # gỗ và cáp rên
dat(sfx, c(9), u_u(MOI[12] - c(9), 82), 0.6)
dat(sfx, c(12, 0.0), chap_choe(), 0.6); dat(sfx, c(12, 0.02), coi_tut(1.3), 0.5)   # 13: nhảy
dat(sfx, c(12, 0.02) + 1.25, tom(), 0.9); dat(sfx, c(12, 0.02) + 1.5, tom(1.1), 0.5, -0.4)

def ghi(ten, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    os.makedirs(os.path.dirname(ten), exist_ok=True)
    with wave.open(ten, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
ghi(os.path.join(goc, 'nhac4.wav'), nhac); ghi(os.path.join(goc, 'sfx4.wav'), sfx)
