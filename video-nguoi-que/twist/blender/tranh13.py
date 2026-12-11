"""Phim 13: vẽ các ảnh phẳng dán trong cảnh (tranh trong phòng Louvre, báo, áp phích, cảnh ngoài cửa sổ) bằng PIL,
theo phong cách vẽ tay của kênh: màu phẳng rực, viền mực đậm. Mona Lisa dùng ảnh bức tranh thật (web/anh/monalisa.jpg,
tranh công cộng), nếu thiếu ảnh thì dùng nhân vật hoạt hình của kênh (work/the13/p_lisa.png). Chạy sau khi đã vẽ work/the13/ (blender/dien13.py gọi tự động)."""
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
D = 'work/the13'; INK = (36, 23, 38)

def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/System/Library/Fonts/Supplemental/Georgia Bold.ttf',
              '/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf', '/Library/Fonts/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

def doc(a, b, w, h):   # dải màu dọc từ a (trên) tới b (dưới)
    im = Image.new('RGB', (w, h)); dr = ImageDraw.Draw(im)
    for y in range(h): t = y / max(1, h - 1); dr.line([(0, y), (w, y)], tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    return im

def doi(dr, w, y0, cao, mau, seed, n=5):   # dãy đồi lượn sóng có viền mực
    r = random.Random(seed); pts = [(0, y0)]
    for i in range(n + 1): pts.append((w * i / n, y0 - r.uniform(0.2, 1.0) * cao))
    pts += [(w, y0 + 2000), (0, y0 + 2000)]
    sm = [pts[0]] + [(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / 8, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (0.5 - 0.5 * math.cos(math.pi * k / 8))) for i in range(1, n + 1) for k in range(8)] + pts[-3:]
    dr.polygon(sm, fill=mau, outline=INK); dr.line(sm[:-2], fill=INK, width=4)

def chan_dung(ten, nen, w=600, h=860, phong=None):
    """Chân dung: cắt nửa trên ảnh nhân vật, đặt trên nền phong cảnh."""
    im = phong or doc(nen[0], nen[1], w, h)
    c = Image.open(f'{D}/{ten}.png').convert('RGBA'); bb = c.getbbox(); c = c.crop((bb[0], bb[1], bb[2], bb[1] + int((bb[3] - bb[1]) * 0.56)))
    k = min(w * 0.95 / c.width, h * 0.92 / c.height); c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
    im = im.convert('RGBA'); im.alpha_composite(c, ((w - c.width) // 2, h - c.height)); return im.convert('RGB')

def phong_lisa(w=600, h=860):
    im = doc((150, 185, 190), (205, 200, 150), w, h); dr = ImageDraw.Draw(im)
    doi(dr, w, h * 0.42, h * 0.12, (110, 150, 150), 2, 4); doi(dr, w, h * 0.52, h * 0.1, (120, 140, 90), 3, 5)
    dr.line([(w * 0.15, h * 0.62), (w * 0.3, h * 0.5), (w * 0.22, h * 0.44)], fill=(170, 120, 70), width=14)   # đường quanh co
    dr.line([(w * 0.85, h * 0.6), (w * 0.75, h * 0.48), (w * 0.82, h * 0.43)], fill=(110, 140, 180), width=12)  # dòng sông
    return im

LISA = 'web/anh/monalisa.jpg'
def lisa_that(w, h):
    """Ảnh bức Mona Lisa thật, cắt giữa đúng tỉ lệ w:h (giữ phần mặt ở trên)."""
    if not os.path.exists(LISA): return chan_dung('p_lisa', None, w, h, phong_lisa(w, h))
    im = Image.open(LISA).convert('RGB'); k = w / h
    if im.width / im.height > k: sw = int(im.height * k); im = im.crop(((im.width - sw) // 2, 0, (im.width + sw) // 2, im.height))
    else: sh = int(im.width / k); y0 = int((im.height - sh) * 0.3); im = im.crop((0, y0, im.width, y0 + sh))
    return im.resize((w, h), Image.LANCZOS)

def phong_canh(w, h, seed, troi=((90, 160, 235), (200, 230, 250))):
    im = doc(troi[0], troi[1], w, h); dr = ImageDraw.Draw(im); r = random.Random(seed)
    dr.ellipse([w * 0.7, h * 0.1, w * 0.82, h * 0.1 + w * 0.12], fill=(255, 220, 110), outline=INK, width=4)
    doi(dr, w, h * 0.55, h * 0.18, (90, 150, 190), seed, 4); doi(dr, w, h * 0.68, h * 0.14, (95, 170, 90), seed + 1, 5); doi(dr, w, h * 0.82, h * 0.1, (60, 130, 70), seed + 2, 6)
    for _ in range(6):
        x, y = r.uniform(0.05, 0.95) * w, r.uniform(0.7, 0.9) * h
        dr.rectangle([x - 5, y - 40, x + 5, y], fill=(110, 70, 40), outline=INK); dr.ellipse([x - 32, y - 90, x + 32, y - 30], fill=(50, 120, 60), outline=INK, width=4)
    return im

def bien(w, h):   # biển có thuyền buồm
    im = doc((110, 170, 235), (210, 235, 250), w, h); dr = ImageDraw.Draw(im)
    dr.rectangle([0, h * 0.55, w, h], fill=(40, 100, 170), outline=INK)
    for k in range(10): y = h * 0.6 + k * h * 0.04; dr.arc([k * 60 % w - 40, y, k * 60 % w + 40, y + 20], 200, 340, fill=(230, 240, 250), width=4)
    for x, s in ((w * 0.3, 1.0), (w * 0.7, 0.7)):
        dr.polygon([(x - 110 * s, h * 0.6), (x + 110 * s, h * 0.6), (x + 80 * s, h * 0.68), (x - 80 * s, h * 0.68)], fill=(140, 80, 40), outline=INK)
        dr.line([(x, h * 0.6), (x, h * 0.6 - 230 * s)], fill=INK, width=6)
        dr.polygon([(x + 6, h * 0.6 - 220 * s), (x + 6, h * 0.6 - 20 * s), (x + 120 * s, h * 0.6 - 30 * s)], fill=(250, 245, 230), outline=INK)
    return im

def hoa(w, h):    # tĩnh vật bình hoa
    im = doc((70, 40, 50), (120, 70, 60), w, h); dr = ImageDraw.Draw(im); r = random.Random(4)
    dr.rectangle([0, h * 0.75, w, h], fill=(150, 90, 50), outline=INK)
    dr.polygon([(w * 0.4, h * 0.5), (w * 0.6, h * 0.5), (w * 0.66, h * 0.76), (w * 0.34, h * 0.76)], fill=(60, 110, 170), outline=INK)
    for _ in range(14):
        x, y = w * 0.5 + r.uniform(-0.25, 0.25) * w, h * 0.32 + r.uniform(-0.18, 0.12) * h; rr = r.uniform(26, 44)
        dr.line([(x, y), (w * 0.5, h * 0.5)], fill=(60, 120, 60), width=5)
        dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=r.choice([(230, 70, 70), (250, 200, 60), (250, 240, 230), (230, 120, 170)]), outline=INK, width=4)
    return im

def thuyen(w, h): return bien(w, h)

def chu_giua(dr, txt, cx, y, f, mau=INK):
    bb = dr.textbbox((0, 0), txt, font=f); dr.text((cx - (bb[2] - bb[0]) / 2, y), txt, font=f, fill=mau)

def bao(w=600, h=860):
    im = Image.new('RGB', (w, h), (244, 236, 214)); dr = ImageDraw.Draw(im)
    chu_giua(dr, 'LE JOURNAL', w / 2, 24, font(78)); dr.line([(30, 120), (w - 30, 120)], fill=INK, width=5); dr.line([(30, 130), (w - 30, 130)], fill=INK, width=2)
    chu_giua(dr, 'LA JOCONDE', w / 2, 150, font(70), (170, 30, 30)); chu_giua(dr, 'A DISPARU !', w / 2, 225, font(70), (170, 30, 30))
    p = lisa_that(300, 420); im.paste(p, (150, 320)); dr.rectangle([150, 320, 450, 740], outline=INK, width=6)
    for x0 in (36, 470):
        for k in range(24): dr.line([(x0, 330 + k * 17), (x0 + 95, 330 + k * 17)], fill=(140, 130, 115), width=5)
    for k in range(5): dr.line([(36, 760 + k * 18), (w - 36, 760 + k * 18)], fill=(140, 130, 115), width=5)
    return im

def ap_phich(w=600, h=830):
    im = Image.new('RGB', (w, h), (250, 240, 205)); dr = ImageDraw.Draw(im)
    dr.rectangle([12, 12, w - 12, h - 12], outline=INK, width=8)
    chu_giua(dr, 'AVIS', w / 2, 30, font(96), (170, 30, 30)); chu_giua(dr, 'VOLÉE AU LOUVRE', w / 2, 140, font(46))
    p = lisa_that(320, 450); im.paste(p, (140, 210)); dr.rectangle([140, 210, 460, 660], outline=INK, width=6)
    chu_giua(dr, 'RÉCOMPENSE', w / 2, 690, font(52), (170, 30, 30)); chu_giua(dr, '25 000 F', w / 2, 750, font(46))
    return im

def pho_mai(w=600, h=600):   # mái nhà Paris nhìn qua cửa sổ gác
    im = doc((40, 110, 220), (170, 215, 250), w, h); dr = ImageDraw.Draw(im)
    dr.polygon([(w * 0.62, h * 0.55), (w * 0.67, h * 0.1), (w * 0.72, h * 0.55)], fill=(120, 100, 90), outline=INK)   # tháp sắt xa xa
    dr.line([(w * 0.67, h * 0.1), (w * 0.67, h * 0.04)], fill=INK, width=4)
    r = random.Random(8)
    for k in range(6):
        x = k * w / 5 - 40; y = h * 0.55 + r.uniform(-30, 40)
        dr.polygon([(x, h), (x, y + 40), (x + 70, y), (x + 150, y), (x + 200, y + 40), (x + 200, h)], fill=(95, 115, 140), outline=INK)
        dr.rectangle([x + 120, y - 50, x + 140, y], fill=(190, 90, 60), outline=INK)
        for j in range(2): dr.rectangle([x + 30 + j * 70, y + 70, x + 70 + j * 70, y + 120], fill=(250, 220, 140), outline=INK, width=3)
    return im

def flo_vom(w=640, h=580):   # mái vòm đỏ cam và tháp chuông Florence
    im = doc((30, 100, 220), (160, 210, 250), w, h); dr = ImageDraw.Draw(im)
    dr.rectangle([w * 0.62, h * 0.12, w * 0.74, h], fill=(240, 225, 200), outline=INK, width=4)
    for k in range(5): dr.line([(w * 0.62, h * 0.2 + k * 50), (w * 0.74, h * 0.2 + k * 50)], fill=(60, 120, 80), width=6)
    dr.rectangle([w * 0.12, h * 0.55, w * 0.58, h], fill=(240, 225, 200), outline=INK, width=4)
    dr.pieslice([w * 0.14, h * 0.2, w * 0.56, h * 0.9], 180, 360, fill=(205, 95, 60), outline=INK, width=5)
    for k in range(1, 6): dr.arc([w * 0.14 + k * 14, h * 0.2 + k * 6, w * 0.56 - k * 14, h * 0.9], 180, 360, fill=(240, 225, 200), width=3)
    dr.rectangle([w * 0.33, h * 0.12, w * 0.37, h * 0.22], fill=(240, 225, 200), outline=INK, width=3)
    for x in range(0, w, 110): dr.polygon([(x, h), (x, h * 0.8), (x + 55, h * 0.72), (x + 110, h * 0.8), (x + 110, h)], fill=(200, 110, 70), outline=INK)
    return im

def damask(n=256):   # giấy dán tường hoa văn đỏ rượu (ô lặp liền mạch)
    im = Image.new('RGB', (n, n), (74, 16, 28)); dr = ImageDraw.Draw(im); t = (92, 26, 38); v = (120, 78, 50)
    for cx, cy in ((n / 2, n / 2), (0, 0), (n, 0), (0, n), (n, n)):
        dr.polygon([(cx, cy - 70), (cx + 34, cy), (cx, cy + 70), (cx - 34, cy)], fill=t)
        dr.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=(64, 12, 24))
        for sx in (-1, 1): dr.arc([cx + sx * 20 - 30, cy - 50, cx + sx * 20 + 30, cy + 10], 200 if sx < 0 else 270, 340 if sx < 0 else 70, fill=v, width=3)
    for cx, cy in ((0, n / 2), (n, n / 2), (n / 2, 0), (n / 2, n)): dr.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=v)
    return im.filter(ImageFilter.GaussianBlur(0.8))

def luu(im, ten): im.save(f'{D}/{ten}.png')
luu(damask(), 'damask')

luu(lisa_that(700, 1000), 'tranh_lisa')
luu(chan_dung('p_lord', ((120, 30, 40), (60, 20, 30)), 800, 600), 'tranh_lord')
luu(chan_dung('p_mae', ((40, 100, 110), (20, 60, 70)), 960, 680), 'tranh_mae')
luu(bien(960, 680), 'tranh_bien'); luu(phong_canh(960, 680, 5), 'tranh_doi'); luu(hoa(800, 600), 'tranh_hoa'); luu(thuyen(960, 680), 'tranh_thuyen')
luu(bao(), 'bao'); luu(ap_phich(), 'ap_phich'); luu(pho_mai(), 'pho_mai'); luu(flo_vom(), 'flo_vom')
print('xong tranh13')
