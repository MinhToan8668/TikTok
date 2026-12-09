"""Kéo giãn khung một phim (dựng theo giọng Kokoro) cho khớp giọng mới (work/mapNN.json từ giong-ngoai.py).
Khung lẻ thì trộn hai khung kề nhau, không trộn qua chỗ cắt cảnh (mốc cảnh đọc từ web/phimNN/story.js).
Dùng: python3 blender/gian.py NN <thư mục vào> <thư mục ra> [đuôi=jpg]     (chạy lại là tiếp tục)"""
import json, os, re, sys, numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
NN, VAO, RA = sys.argv[1], sys.argv[2], sys.argv[3]; DUOI = sys.argv[4] if len(sys.argv) > 4 else "jpg"
MAP = json.load(open(f"work/map{NN}.json")); cu, moi = [a for a, _ in MAP], [b for _, b in MAP]
st = open(f"web/phim{NN}/story.js", encoding="utf-8").read()
CAT = [round(float(t) * 30) for t in re.findall(r"\['\w+',\s*([\d.]+)", st.split("const CUT")[1].split("];")[0])][1:]
ds = sorted(f for f in os.listdir(VAO) if f.endswith("." + DUOI)); CUOI = len(ds) - 1
canh = lambda f: sum(f >= c for c in CAT)
os.makedirs(RA, exist_ok=True)
nap = lambda f: np.asarray(Image.open(os.path.join(VAO, f"f{f:04d}.{DUOI}")).convert("RGB"), np.float32)
tong = round(MAP[-1][1] * 30)
for n in range(tong):
    out = os.path.join(RA, f"f{n:04d}.jpg")
    if os.path.exists(out): continue
    f = min(np.interp(n / 30, moi, cu) * 30, CUOI); a = int(f); b = min(a + 1, CUOI); w = f - a
    if canh(a) != canh(b): w = 0.0
    x = nap(a) if w <= 0.02 else nap(a) * (1 - w) + nap(b) * w
    Image.fromarray(np.clip(x + 0.5, 0, 255).astype(np.uint8)).save(out, quality=94)
print(f"{tong} khung mới từ {CUOI + 1} khung gốc, {len(CAT)} chỗ cắt")
