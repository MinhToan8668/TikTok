# Bàn giao video Mac ↔ cloud

Mac có footage gốc và DaVinci Resolve. Cloud chỉ có proxy. Repo này PHẢI là private.
Trả lời bằng tiếng Việt, ngắn gọn. Mỗi dự án một thư mục, tên không dấu, ví dụ `vlog-da-lat`.

| File trong `<dự án>/` | Nội dung | Đi bằng |
|---|---|---|
| `proxy/` | video 540p | GitHub Releases: Mac `node kho.mjs day`, cloud `node kho.mjs keo` |
| `proxy.json`, `kho.json` | máy tự ghi: nối proxy với file gốc, fps, timecode, mã kiểm tra | git |
| `BAN-GIAO.md` | mục tiêu, phong cách đã chốt, đã làm, còn lại, chỗ Resolve không áp được | git |
| `timeline.json` | bản dựng, nguồn duy nhất đúng | git |

Không commit video. Cloud không gửi được file lên Releases, chỉ tải về.

## timeline.json

Mọi mốc là **số khung hình nguyên**. `vao`/`ra` theo fps của nguồn, tính từ khung đầu file, không gồm khung `ra`.
`dat`/`dai` theo fps timeline, tính từ 0.

```json
{"ten":"","phien_ban":1,"fps":"30000/1001","rong":1080,"cao":1920,
 "track":[{"ten":"V1","loai":"video","doan":[
   {"id":"v1-001","proxy":"Cảnh 1.mp4","vao":120,"ra":210,"dat":0,"toc":1,"zoom":1,"x":0,"y":0,"am_db":0,"ghi_chu":""}]}],
 "chu":[{"id":"c1","noi_dung":"","dat":0,"dai":60,"kieu":""}],"marker":[{"dat":0,"ghi_chu":""}]}
```

## Mac, buổi tối: "bàn giao lên cloud"

1. `git pull`, rồi `node kho.mjs proxy <thư mục source> <dự án>`. Clip báo ⚠ fps không đều: tạo bản fps cố định, thay trong timeline, tạo proxy từ bản đó.
2. Ghi `timeline.json` từ timeline đang mở trong Resolve, viết `BAN-GIAO.md`. Session cloud không thấy đoạn chat này nên ghi đủ.
3. `node kho.mjs day <dự án>`, commit, push lên `main`. Chỉ báo "tắt máy được" khi cả hai bước đã xong.

## Cloud, ban ngày: "edit tiếp"

1. `git fetch origin main` và gộp bản mới nhất, `node kho.mjs keo <dự án>`, đọc `BAN-GIAO.md`, xem khung hình và lời thoại trước khi cắt.
2. Sửa `timeline.json`, tăng `phien_ban`, render nháp 540p bằng ffmpeg từ đúng file đó, tự xem khung hình tại các điểm cắt.
3. Gửi bản nháp MP4 thẳng vào chat.
4. Cập nhật `BAN-GIAO.md`, commit, push sau mỗi lượt. Ghi tên nhánh đã push vào câu trả lời.
5. Không chỉnh màu: người dùng tự làm trong Resolve.

## Mac, tối về: "lấy về Resolve"

1. Lấy nhánh cloud đã push, nhân bản timeline trong Resolve, chỉ sửa trên bản nhân.
2. Áp `timeline.json` bằng file gốc theo `proxy.json`, đọc lại từ Resolve và so từng đoạn: file, vào, ra, vị trí.
3. Báo rõ chỗ không áp được. Không render bản cuối khi chưa được yêu cầu.

Dự án xong, muốn xoá proxy trên GitHub: `gh release delete <dự án> --cleanup-tag` (hỏi người dùng trước).
