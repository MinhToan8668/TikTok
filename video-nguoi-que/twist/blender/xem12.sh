#!/usr/bin/env bash
# Ảnh tĩnh Blender cho phim 12 (chuông, băng nứt, băng vỡ, cái hố) vào stills/b12/ + ảnh tổng hợp.
#   bash blender/xem12.sh [cảnh:biến thể ...]   (mặc định 4 cảnh × 3 biến thể)
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; mkdir -p stills/b12
S="${@:-ring:0 ring:1 ring:2 crack:0 crack:1 crack:2 fall:0 fall:1 fall:2 after:0 after:1 after:2}"
for cv in $S; do c=${cv%:*}; v=${cv#*:}; t0=$(date +%s)
  $B -b -P blender/ho12.py -- $c stills/b12 540 16 $v > work/b12_${c}_$v.log 2>&1 || echo "LOI $c $v"
  echo "$c $v: $(( $(date +%s) - t0 )) s"; done
python3 - <<'PY'
from PIL import Image; import glob
fs = sorted(glob.glob('stills/b12/*_[0-9].png')); ims = [Image.open(f).convert('RGB').resize((270, 480)) for f in fs]
if ims:
    c = 6; o = Image.new('RGB', (270 * c, 480 * ((len(ims) + c - 1) // c)), (20, 20, 24))
    for i, im in enumerate(ims): o.paste(im, ((i % c) * 270, (i // c) * 480))
    o.save('stills/b12/tong-hop.jpg', quality=88); print('tong-hop:', len(ims))
PY
