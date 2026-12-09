#!/usr/bin/env bash
# Render các cảnh Blender của phim 12 vào frames12b/ (chạy lại là tiếp tục, khung đã có thì bỏ qua):  bash blender/render12.sh [cảnh ...]
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; mkdir -p frames12b
S="${@:-louder ring cracks stomp end}"
for c in $S; do echo "$(date +%T) $c"; $B -b -P blender/phim12.py -- $c frames12b 540 12 1 > work/r12_$c.log 2>&1 || echo "LOI $c"; done
echo "$(date +%T) xong $(ls frames12b | wc -l) khung"
