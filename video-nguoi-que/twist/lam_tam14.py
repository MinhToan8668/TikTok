"""Phim 14: chuẩn bị tấm nền cho trình ghép — phóng tấm nền Cycles lên 1080x1920 (lanczos) và tạo lớp trước có alpha
(ảnh nền × mặt nạ vật đứng trước nhân vật). Dùng: python3 lam_tam14.py  → stills/s14/tam/<cảnh>_1080.jpg, <cảnh>_truoc.png"""
import glob, os
from PIL import Image, ImageFilter
D = 'stills/s14/tam'
for p in sorted(glob.glob(f'{D}/s*.png')):
    if p.endswith(('_mat.png', '_truoc.png')): continue
    c = os.path.basename(p)[:-4]
    nen = Image.open(p).convert('RGB').resize((1080, 1920), Image.LANCZOS); nen.save(f'{D}/{c}_1080.jpg', quality=93)
    m = f'{D}/{c}_mat.png'
    if os.path.exists(m):
        a = Image.open(m).convert('L').resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))
        t = nen.copy(); t.putalpha(a); t.save(f'{D}/{c}_truoc.png')
    print('xong', c)
