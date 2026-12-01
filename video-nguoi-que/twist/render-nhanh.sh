#!/usr/bin/env bash
# Render song song:  bash render-nhanh.sh <phim> <tổng khung> [số tiến trình=3]   → frames/fNNNN.jpg (chạy lại là tiếp tục)
set -e; cd "$(dirname "$0")"; P="${1:?phim}"; N="${2:?tong khung}"; J="${3:-3}"; mkdir -p frames work
for i in $(seq 0 $((J-1))); do a=$((N*i/J)); b=$((N*(i+1)/J-1)); RESUME=1 HASH="?phim=$P" node render.mjs frames "$a-$b" > "work/render-$i.log" 2>&1 & done
wait; ls frames | wc -l
