#!/usr/bin/env bash
# Cập nhật skill từ bản gốc github.com/mromidev/claude-animated-shorts (MIT).  bash .claude/skills/cartoon-3d-short/capnhat.sh
# Chép code + tài liệu vào repo; ảnh tham khảo (chỉ để học phong cách, không thuộc giấy phép MIT) để ở references/frames,
# references/sheets và bị git bỏ qua.
set -e; D="$(cd "$(dirname "$0")" && pwd)"; T="$(mktemp -d)"
git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts "$T/cas"
H="$(git -C "$T/cas" log -1 --format='%H %ad' --date=short)"
rm -rf "$D/templates" "$D/references"
cp -r "$T/cas/SKILL.md" "$T/cas/README.md" "$T/cas/LICENSE" "$T/cas/templates" "$T/cas/references" "$D/"
printf 'references/frames/\nreferences/sheets/\n' > "$D/.gitignore"
printf '# Nguồn\n\nChép nguyên từ https://github.com/mromidev/claude-animated-shorts (MIT, © Mr omi).\n\n- Bản đang dùng: `%s`\n- Cập nhật: `bash .claude/skills/cartoon-3d-short/capnhat.sh` rồi xem `git diff` trước khi commit.\n- Không sửa trực tiếp các file chép về; phần riêng của kênh nằm ở `video-nguoi-que/twist/`.\n- `toon.ts` ở đây là gốc của `video-nguoi-que/twist/web/toonbase.js`: khi nó đổi, chạy lại bước bỏ kiểu trong `caidat.sh` của twist.\n' "$H" > "$D/NGUON.md"
rm -rf "$T"; echo "đã cập nhật: $H"
