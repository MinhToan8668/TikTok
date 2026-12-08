"""Kéo giãn khung phim 11 (render theo giọng Kokoro, frames11/) theo giọng mới (work/map11.json) -> frames11_moi/.
Khung lẻ thì trộn hai khung kề nhau, không trộn qua chỗ cắt cảnh.  Dùng: python3 blender/gian11.py"""
import json, os, numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
MAP = json.load(open("work/map11.json")); cu, moi = [a for a, _ in MAP], [b for _, b in MAP]
CAT = [round(t * 30) for t in (3.3, 5.5, 11.9, 14.5, 17.7, 19.4, 21.5, 25.0, 27.8, 30.2, 33.2, 37.5, 41.5, 43.2, 50.1, 53.0)]
canh = lambda f: sum(f >= c for c in CAT)
os.makedirs("frames11_moi", exist_ok=True)
nap = lambda f: np.asarray(Image.open(f"frames11/f{f:04d}.png").convert("RGB"), np.float32)
tong = round(MAP[-1][1] * 30); thieu = 0
for n in range(tong):
    out = f"frames11_moi/f{n:04d}.png"
    if os.path.exists(out): continue
    f = min(np.interp(n / 30, moi, cu) * 30, 1745); a = int(f); b = min(a + 1, 1745); w = f - a
    if canh(a) != canh(b): w = 0.0
    if not os.path.exists(f"frames11/f{a:04d}.png") or (w > 0.02 and not os.path.exists(f"frames11/f{b:04d}.png")): thieu += 1; continue
    x = nap(a) if w <= 0.02 else nap(a) * (1 - w) + nap(b) * w
    Image.fromarray(np.clip(x + 0.5, 0, 255).astype(np.uint8)).save(out)
print(f"{tong} khung mới, thiếu khung gốc cho {thieu}")
