"""Ghép khung phim 12: khung three.js (frames/*.jpg) + cảnh Blender (frames12b/*.png, phóng lên 1080×1920) -> frames12_ghep/.
Khung Blender có thì thay, không có thì giữ khung cũ.  Dùng: python3 blender/ghep12.py [khung Blender=frames12b] [thư mục ra=frames12_ghep]"""
import os, sys
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
BL = sys.argv[1] if len(sys.argv) > 1 else "frames12b"; RA = sys.argv[2] if len(sys.argv) > 2 else "frames12_ghep"
os.makedirs(RA, exist_ok=True); thay = 0
for f in sorted(os.listdir("frames")):
    if not f.endswith(".jpg"): continue
    ra = os.path.join(RA, f); b = os.path.join(BL, f[:-4] + ".png")
    if os.path.lexists(ra): os.remove(ra)
    if os.path.exists(b): Image.open(b).convert("RGB").resize((1080, 1920), Image.LANCZOS).save(ra, quality=94); thay += 1
    else: os.symlink(os.path.abspath(os.path.join("frames", f)), ra)
print("thay", thay, "khung bằng cảnh Blender")
