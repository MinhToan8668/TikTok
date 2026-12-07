#!/usr/bin/env bash
# Chuẩn bị máy mới: tải three.js r160, ghép thư viện nhân vật, nối Playwright.  bash caidat.sh
set -e; cd "$(dirname "$0")"
mkdir -p web/lib node_modules
if [ ! -f web/lib/three.module.js ]; then T=$(mktemp -d); (cd "$T" && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz) && cp "$T/package/build/three.module.js" web/lib/; fi
cat web/toonbase.js web/dan.js > web/toon.js   # chạy lại dòng này mỗi khi sửa dan.js
[ -e node_modules/playwright ] || ln -sfn "$(npm root -g)/playwright" node_modules/playwright
python3 -c "import kokoro, faster_whisper, soundfile" 2>/dev/null || pip install -q kokoro faster-whisper soundfile   # giọng đọc tự động + mốc từng chữ
python3 tai-vat-lieu.py   # vật liệu thật cho các phim PBR (tải từ Poly Haven)
echo "xong. Xem ảnh: HASH='?phim=06' node render.mjs stills/a '5,135,225' && python3 sheet.py stills/a stills/sheet.jpg"
