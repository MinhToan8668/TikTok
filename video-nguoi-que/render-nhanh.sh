#!/bin/sh
# Render song song để nhanh hơn: chia phim thành N đoạn, mỗi đoạn một tiến trình, rồi nối lại.
# Dùng: sh render-nhanh.sh <trang.html> <ten-file.mp4> [số tiến trình, mặc định 3] [khung đầu] [khung cuối]
cd "$(dirname "$0")" || exit 1
TRANG=$1; RA=$2; N=${3:-3}; DAU=${4:-0}
TONG=${5:-$(CHI_DEM=1 node render.mjs "$TRANG" | tail -1)}
[ -n "$TONG" ] || { echo "Không đọc được số khung hình"; exit 1; }
mkdir -p out; : > out/noi.txt; i=0
while [ $i -lt "$N" ]; do
  TU=$((DAU + (TONG - DAU) * i / N)); DEN=$((DAU + (TONG - DAU) * (i + 1) / N))
  TU=$TU DEN=$DEN node render.mjs "$TRANG" "doan-$i.mp4" > "out/doan-$i.log" 2>&1 &
  echo "file 'doan-$i.mp4'" >> out/noi.txt; i=$((i + 1))
done
wait
grep -l "LỖI" out/doan-*.log 2>/dev/null && { echo "Có đoạn bị lỗi, xem out/doan-*.log"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i out/noi.txt -c copy "out/$RA" && echo "Xong → out/$RA"
