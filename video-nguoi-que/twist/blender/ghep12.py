"""Ghép khung phim 12: khung three.js (frames/*.jpg) + cảnh Blender (frames12b/*.png, phóng lên 1080×1920) -> frames12_ghep/.
Khung Blender có thì thay, không có thì giữ khung cũ.  Dùng: python3 blender/ghep12.py"""
import os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
os.makedirs("frames12_ghep", exist_ok=True); thay = 0
for f in sorted(os.listdir("frames")):
    if not f.endswith(".jpg"): continue
    ra = os.path.join("frames12_ghep", f); b = os.path.join("frames12b", f[:-4] + ".png")
    if os.path.lexists(ra): os.remove(ra)
    if os.path.exists(b): Image.open(b).convert("RGB").resize((1080, 1920), Image.LANCZOS).save(ra, quality=94); thay += 1
    else: os.symlink(os.path.abspath(os.path.join("frames", f)), ra)
print("thay", thay, "khung bằng cảnh Blender")
