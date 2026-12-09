"""Render cách khung (bước 2) rồi lấp khung thiếu bằng cách trộn hai khung kề nhau, không trộn qua chỗ cắt cảnh.
Mốc cảnh lấy từ blender/phimNN.py (C('id', t0, t1 ...) hoặc SHOTS = {'id': (t0, t1)}) và web/phimNN/story.js (CUT).
Dùng: python3 blender/lap-khung.py NN <thư mục khung> <tổng số khung> [đuôi=png]   (chạy lại được)"""
import os, re, sys, numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
NN, D, TONG = sys.argv[1], sys.argv[2], int(sys.argv[3]); DUOI = sys.argv[4] if len(sys.argv) > 4 else "png"
moc = set()
for p, mau in ((f"blender/phim{NN}.py", r"C\('\w+',\s*([\d.]+)|'\w+':\s*\(([\d.]+)"), (f"web/phim{NN}/story.js", r"\['\w+',\s*([\d.]+)")):
    if os.path.exists(p): moc |= {round(float(a or b) * 30) for a, b in (m if isinstance(m, tuple) else (m, "") for m in re.findall(mau, open(p, encoding="utf-8").read()))}
canh = lambda f: sum(f >= c for c in moc)
ten = lambda f: os.path.join(D, f"f{f:04d}.{DUOI}")
co = [os.path.exists(ten(f)) for f in range(TONG)]; lap = 0
for f in range(TONG):
    if co[f]: continue
    p = next((k for k in range(f - 1, max(-1, f - 4), -1) if co[k] and canh(k) == canh(f)), None)
    q = next((k for k in range(f + 1, min(TONG, f + 4)) if co[k] and canh(k) == canh(f)), None)
    if p is None and q is None: continue   # khung này không thuộc phần render (vd. cảnh của engine khác)
    if p is None or q is None: Image.open(ten(p if q is None else q)).save(ten(f)); lap += 1; continue
    w = (f - p) / (q - p); x = np.asarray(Image.open(ten(p)).convert("RGB"), np.float32) * (1 - w) + np.asarray(Image.open(ten(q)).convert("RGB"), np.float32) * w
    Image.fromarray(np.clip(x + 0.5, 0, 255).astype(np.uint8)).save(ten(f)); lap += 1
print(f"lấp {lap} khung, {len(moc)} mốc cảnh")
