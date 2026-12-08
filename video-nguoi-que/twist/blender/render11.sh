#!/usr/bin/env bash
# Render toàn phim 11 vào frames11/ (chạy lại là tiếp tục, khung đã có thì bỏ qua):  bash blender/render11.sh [cảnh ...]
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; mkdir -p frames11
S="${@:-hook city bet signs cam dare sweep flowers shout kids plan can onebag friends street mayor end}"
for c in $S; do echo "$(date +%T) $c"; $B -b -P blender/phim11.py -- $c frames11 540 10 1 > work/r11_$c.log 2>&1 || echo "LOI $c"; done
echo "$(date +%T) xong $(ls frames11 | wc -l) khung"
