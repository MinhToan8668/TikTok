#!/usr/bin/env bash
# Render các cảnh Blender của phim 12 (chạy lại là tiếp tục, khung đã có thì bỏ qua):  RA=frames12c BUOC=2 bash blender/render12.sh [cảnh ...]
# Cảnh vỡ băng (louder) luôn render đủ từng khung. Bước 2 thì lấp khung lẻ: python3 blender/lap-khung.py 12 $RA 1734
B=${BLENDER:-blender}; cd "$(dirname "$0")/.."; RA=${RA:-frames12b}; BUOC=${BUOC:-1}; mkdir -p $RA
S="${@:-louder ring cracks stomp end}"
for c in $S; do b=$BUOC; [ "$c" = louder ] && b=1; echo "$(date +%T) $c"; $B -b -P blender/phim12.py -- $c $RA 540 12 $b > work/r12_$c.log 2>&1 || echo "LOI $c"; done
echo "$(date +%T) xong $(ls $RA | wc -l) khung"
