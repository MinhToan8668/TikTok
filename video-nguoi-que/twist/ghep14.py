"""Phim 14 bản 2: ghép các cảnh đã render (frames14r/<cảnh>/fNNNN.png) thành chuỗi liên tục frames14v/fNNNN.jpg.
Nối cảnh theo canh14: 'hoa' = hoà 8 khung từ khung đệm của cảnh trước; còn lại nối thẳng (cú bay/lia đã nằm trong chuyển động máy quay).
Rồi xuất: python3 ghep14.py && ffmpeg ... (xem cuối file)."""
import os, sys, subprocess
from PIL import Image
sys.path.insert(0, 'blender'); import canh14
F = canh14.F; SH = canh14.SHOTS; os.makedirs('frames14v', exist_ok=True)
N = F(SH[-1]['t1']); thieu = []
def doc(c, f):
    p = f'frames14r/{c}/f{f:04d}.png'
    return Image.open(p).convert('RGB') if os.path.exists(p) else None
for i, sh in enumerate(SH):
    a, b = F(sh['t0']), F(sh['t1'])
    for f in range(a, b):
        im = doc(sh['id'], f)
        if im is None: thieu.append((sh['id'], f)); continue
        if i > 0 and sh['noi'] == 'hoa' and f - a < 8:
            truoc = doc(SH[i - 1]['id'], f)
            if truoc is not None: im = Image.blend(truoc, im, (f - a + 1) / 9)
        im.save(f'frames14v/f{f:04d}.jpg', quality=94)
print('khung:', N, 'thiếu:', len(thieu), thieu[:5])
if not thieu:
    cmd = ['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', 'frames14v/f%04d.jpg', '-i', 'work/mix14.m4a',
           '-vf', os.environ.get('LOC', 'lut3d=lut/ricks.cube') + ',ass=work/phude14.ass', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out/kentucky-for-christmas-nhap2.mp4']
    os.makedirs('out', exist_ok=True); subprocess.run(cmd, check=True); print('xong: out/kentucky-for-christmas-nhap2.mp4')
