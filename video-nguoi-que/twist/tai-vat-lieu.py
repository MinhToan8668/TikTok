"""Tải vật liệu thật (CC0, Poly Haven) cho các phim dùng PBR vào web/tai-san/. Chạy: python3 tai-vat-lieu.py
File ảnh không đưa vào git; chạy lại trên máy mới trước khi render."""
import json, os, urllib.request
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'web', 'tai-san'); os.makedirs(GOC, exist_ok=True)
VAT_LIEU = ['grass_ground', 'cliff_side', 'rock_boulder_dry', 'rock_wall_08', 'stone_wall', 'stony_dirt_path', 'coast_land_rocks_01', 'curly_teddy_natural', 'mossy_rock', 'rock_face',
            # phim 14 (thế giới thật): sàn gỗ, tường vữa, tuyết, gạch sơn, chiếu tatami, ván gỗ
            'wood_floor', 'painted_plaster_wall', 'snow_02', 'painted_brick', 'tatami_mat', 'clay_plaster', 'brown_planks_05']
UA = {'User-Agent': 'tai-vat-lieu/1.0'}
def lay(url, ten):
    d = os.path.join(GOC, ten)
    if os.path.exists(d) and os.path.getsize(d) > 1000: return
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(d, 'wb') as f: f.write(r.read())
for v in VAT_LIEU:
    with urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{v}', headers=UA), timeout=60) as r: f = json.load(r)
    for khoa, duoi in (('Diffuse', 'mau'), ('nor_gl', 'phap'), ('Rough', 'nham')):
        if khoa in f: lay(f[khoa]['1k']['jpg']['url'], f'{v}_{duoi}.jpg')
        else: print('thiếu', v, khoa, list(f)[:10])
print('xong:', len(os.listdir(GOC)), 'file')
