#!/usr/bin/env bash
# Ảnh xem trước: khung đầu của mỗi cảnh phim 11 → stills/x11/  (bash blender/xem11.sh)
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; rm -rf stills/x11; mkdir -p stills/x11
for c in hook city bet signs cam dare sweep flowers shout kids plan can onebag friends street mayor end; do
  $B -b -P blender/phim11.py -- $c stills/x11/$c 540 8 9999 > work/x11_$c.log 2>&1 || echo "LOI $c"; mv stills/x11/$c/*.png stills/x11/$c.png 2>/dev/null; rmdir stills/x11/$c 2>/dev/null
done
python3 sheet.py stills/x11 stills/x11_sheet.jpg 9
