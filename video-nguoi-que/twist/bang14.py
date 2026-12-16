# Phim 14 — ghép bảng thiết kế nhân vật (character design sheet) từ các ô render của blender/nhanvat14.py.
# Dùng: python3 bang14.py <thư mục ô render> <tên nv> <file ra.jpg>
import os
import sys
from PIL import Image, ImageDraw, ImageFont

DIR, TEN, RA = sys.argv[1], sys.argv[2], sys.argv[3]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F2 = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

THONG_TIN = {
    'takeshi': dict(tieu_de='TAKESHI — THE NERVOUS DREAMER', phu='young shop manager, Japan 1970',
                    mau=[('white shirt', (240, 240, 236)), ('apron navy', (40, 58, 110)), ('bow-tie red', (215, 40, 52)),
                         ('jet black', (18, 16, 18)), ('skin', (232, 170, 135)), ('crispy gold', (190, 110, 30))],
                    ghi=['big round eyes: worried but hopeful', 'tall, thin, slightly hunched', 'quiff = his one vanity',
                         'signature prop: drumstick + striped bucket']),
    'boss': dict(tieu_de='TAKESHI — THE PROUD BOSS', phu='the same man, years later',
                 mau=[('navy suit', (20, 30, 70)), ('tie red', (190, 20, 30)), ('white shirt', (240, 240, 236)),
                      ('silver temples', (140, 140, 145)), ('skin', (232, 170, 135))],
                 ghi=['same face, calmer brows', 'moustache + grey temples', 'stands tall now']),
    'khach_nam': dict(tieu_de='THE HOMESICK TOURIST (HE)', phu='foreign visitor, Tokyo 1970',
                      mau=[('olive coat', (115, 135, 90)), ('scarf red', (190, 40, 30)), ('scarf cream', (240, 215, 150)),
                           ('brown', (90, 70, 46)), ('skin', (232, 160, 128))],
                      ghi=['round glasses', 'camera always on his chest', 'misses turkey at Christmas']),
    'khach_nu': dict(tieu_de='THE HOMESICK TOURIST (SHE)', phu='foreign visitor, Tokyo 1970',
                     mau=[('teal coat', (26, 115, 108)), ('copper curls', (215, 82, 15)), ('boots brown', (90, 30, 15)),
                          ('tights', (30, 20, 20)), ('skin', (235, 165, 133))],
                     ghi=['huge copper curls', 'dramatic, emotional', '"Christmas without turkey…"']),
    'bo': dict(tieu_de='THE FAMILY — DAD', phu='salaryman, 1974',
               mau=[('green sweater', (50, 105, 75)), ('brown trousers', (80, 60, 40)), ('black', (5, 5, 5)),
                    ('skin', (232, 170, 135))], ghi=['square glasses', 'side-parted hair']),
    'me': dict(tieu_de='THE FAMILY — MUM', phu='1974',
               mau=[('rose dress', (190, 64, 76)), ('black bob', (8, 5, 6)), ('skin', (232, 170, 135))],
               ghi=['neat bob with fringe', 'warm and practical']),
    'con': dict(tieu_de='THE FAMILY — DAUGHTER', phu='1974',
                mau=[('sunny yellow', (250, 190, 38)), ('black buns', (8, 5, 6)), ('red shoes', (215, 40, 50)),
                     ('skin', (232, 170, 135))], ghi=['two round buns', 'big eyes, tiny body']),
    'tuong': dict(tieu_de='THE CHICKEN-MAN STATUE', phu='shop mascot statue in a Santa suit',
                  mau=[('santa red', (205, 15, 18)), ('fur white', (245, 245, 240)), ('belt black', (5, 5, 5)),
                       ('buckle gold', (240, 180, 40)), ('skin', (235, 160, 128))],
                  ghi=['plump, jolly, painted look', 'generic white beard (not a real person)', 'stands on a stone plinth']),
}

info = THONG_TIN[TEN]
W, H = 1440, 2620
img = Image.new('RGB', (W, H), (244, 243, 240))
d = ImageDraw.Draw(img)
f_td = ImageFont.truetype(F, 46)
f_phu = ImageFont.truetype(F2, 26)
f_nhan = ImageFont.truetype(F, 22)
f_nho = ImageFont.truetype(F2, 20)


def o(ten):
    p = os.path.join(DIR, ten + '.png')
    return Image.open(p).convert('RGB') if os.path.exists(p) else None


def dan(im, x, y, w, h, nhan):
    if im is None:
        return
    r = min(w / im.width, h / im.height)
    im2 = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
    img.paste(im2, (x + (w - im2.width) // 2, y + (h - im2.height) // 2))
    d.rectangle((x, y, x + w, y + h), outline=(210, 208, 204), width=2)
    if nhan:
        tw = d.textlength(nhan, font=f_nhan)
        d.rectangle((x + 8, y + h - 40, x + 20 + tw, y + h - 8), fill=(255, 255, 255))
        d.text((x + 14, y + h - 38), nhan, font=f_nhan, fill=(25, 25, 28))


d.text((30, 22), info['tieu_de'], font=f_td, fill=(20, 20, 24))
d.text((32, 80), info['phu'] + '   (Character Design Sheet)', font=f_phu, fill=(90, 90, 96))
y0 = 130
dan(o('1_truoc'), 10, y0, 460, 816, '1) FULL BODY FRONT')
dan(o('4_ba_phan_tu'), 480, y0, 460, 816, '4) THREE-QUARTER')
dan(o('2_mat_vui_nhe'), 950, y0, 480, 480, '2) CLOSE-UP FACE')
dan(o('3_nghieng'), 950, y0 + 490, 480, 326, '3) SIDE PROFILE')
y1 = y0 + 830
dan(o('6_hanh_dong'), 10, y1, 460, 816, '6) ACTION POSE')
dan(o('5a_dui'), 480, y1, 400, 400, '5a) PROP')
dan(o('5b_xo'), 480, y1 + 416, 400, 400, '5b) PROP')
# bảng màu + ghi chú
x = 900
d.text((x, y1 + 6), 'COLOR PALETTE', font=f_nhan, fill=(25, 25, 28))
for i, (ten, c) in enumerate(info['mau']):
    yy = y1 + 46 + i * 62
    d.rounded_rectangle((x, yy, x + 70, yy + 50), radius=8, fill=c, outline=(160, 160, 160))
    d.text((x + 84, yy + 12), ten, font=f_nho, fill=(40, 40, 44))
yy = y1 + 46 + len(info['mau']) * 62 + 30
d.text((x, yy), 'PERSONALITY', font=f_nhan, fill=(25, 25, 28))
for i, g in enumerate(info['ghi']):
    d.text((x, yy + 40 + i * 34), '• ' + g, font=f_nho, fill=(40, 40, 44))
y2 = y1 + 840
d.text((14, y2), '7) EXPRESSIONS', font=f_nhan, fill=(25, 25, 28))
bc = [('lo', 'nervous'), ('buon', 'sad'), ('soc', 'shocked'), ('vui', 'overjoyed'),
      ('gian', 'annoyed'), ('nhay', 'sly wink'), ('y_tuong', 'idea!'), ('vui_nhe', 'calm smile')]
for i, (k, ten) in enumerate(bc):
    cx = 10 + (i % 4) * 357
    cy = y2 + 40 + (i // 4) * 355
    dan(o('2_mat_' + k), cx, cy, 345, 345, chr(97 + i) + ') ' + ten)
img.save(RA, quality=92)
print('ghép', RA)
