#!/usr/bin/env bash
# Render toàn phim 11 (chạy lại là tiếp tục, khung đã có thì bỏ qua):  RA=frames11a BUOC=2 bash blender/render11.sh [cảnh ...]
# Trước đó chạy python3 blender/dien11.py (nhân vật diễn theo từng khung). Bước 2 thì lấp khung lẻ: python3 blender/lap-khung.py 11 $RA 1746
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; RA=${RA:-frames11}; BUOC=${BUOC:-1}; mkdir -p $RA
S="${@:-hook city bet signs cam dare sweep flowers shout kids plan can onebag friends street mayor end}"
for c in $S; do echo "$(date +%T) $c"; $B -b -P blender/phim11.py -- $c $RA 540 10 $BUOC > work/r11_$c.log 2>&1 || echo "LOI $c"; done
echo "$(date +%T) xong $(ls $RA | wc -l) khung"
