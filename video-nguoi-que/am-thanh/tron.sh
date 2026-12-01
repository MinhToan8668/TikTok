#!/bin/sh
# Dùng: sh tron.sh [số phim, bỏ trống cho phim 01]
# Trộn giọng + nhạc + hiệu ứng thành out/am.wav: nhạc tự hạ khi có giọng, chuẩn -14 LUFS.
cd "$(dirname "$0")/../out" && ffmpeg -v error -y -i giong$1.wav -i nhac$1.wav -i sfx$1.wav -filter_complex "[0]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=2.2,asplit=2[v][vk];[1]aresample=48000,volume=0.4[n];[n][vk]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[nd];[2]aresample=48000,volume=0.42[s];[v][nd][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[m]" -map "[m]" -ar 48000 am$1.wav
