#!/usr/bin/env bash
# Ghép khung hình + âm thanh + phụ đề thành MP4.  bash xuat.sh <phim> <tên file>   (cần frames/, work/mix<phim>.wav, work/phude<phim>.ass)
set -e; cd "$(dirname "$0")"; P="${1:?phim}"; T="${2:-phim$P}"; mkdir -p out
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i "work/mix$P.wav" -vf "ass=work/phude$P.ass" -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "out/$T.mp4"
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "out/$T.mp4"
echo "--- kiểm tra (trống = không có đoạn đứng hình / đen)"; ffmpeg -i "out/$T.mp4" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
