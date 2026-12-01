"""Tải vật liệu thật (CC0) từ Poly Haven về thư mục này. Chạy: python3 tai.py
File ảnh không đưa vào git; chạy lại script này trên máy mới trước khi render."""
import json, os, urllib.request
GOC = os.path.dirname(os.path.abspath(__file__))
VAT_LIEU = ['leafy_grass', 'concrete_floor_worn_001', 'asphalt_02', 'wood_planks', 'corrugated_iron', 'metal_plate', 'painted_plaster_wall', 'wood_floor_deck', 'coast_sand_01', 'cobblestone_floor_01', 'clay_roof_tiles_02', 'decrepit_wallpaper']
HDRI = 'kloofendal_48d_partly_cloudy_puresky'
def lay(url, ten):
    d = os.path.join(GOC, ten)
    if os.path.exists(d) and os.path.getsize(d) > 1000: return
    rq = urllib.request.Request(url, headers={'User-Agent': 'tai-vat-lieu/1.0'})
    with urllib.request.urlopen(rq, timeout=120) as r, open(d, 'wb') as f: f.write(r.read())
for v in VAT_LIEU:
    with urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{v}', headers={'User-Agent': 'tai-vat-lieu/1.0'}), timeout=60) as r: f = json.load(r)
    for khoa, duoi in (('Diffuse', 'mau'), ('nor_gl', 'phap'), ('Rough', 'nham')):
        if khoa in f: lay(f[khoa]['1k']['jpg']['url'], f'{v}_{duoi}.jpg')
        else: print('thiếu', v, khoa, list(f)[:8])
lay(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/{HDRI}_1k.hdr', 'troi.hdr')
print('xong:', len(os.listdir(GOC)) - 1, 'file')
