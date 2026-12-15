#!/bin/zsh
# Phim 14: render toàn bộ các cảnh trên máy Mac (GPU Metal), mỗi cảnh vào frames14r/<cảnh>/; chạy lại được (bỏ qua khung đã có).
cd "$(dirname "$0")"
for c in s01 s02 s03 s04 s05 s06 s07 s08 s09 s10a s10b s11 s12; do
  TMXK_GPU=METAL /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/phim14r.py -- $c frames14r/$c 1080 16 > frames14r/$c.log 2>&1
  echo "$(date +%T) $c $(ls frames14r/$c | wc -l)"
done
echo HET
