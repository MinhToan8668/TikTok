---
name: ban-giao-video
description: Bàn giao dự án edit video giữa Claude trên Mac (có footage gốc và DaVinci Resolve) và Claude trên cloud (chỉ có proxy) qua kho R2. Dùng khi người dùng nói "bàn giao video lên cloud", "edit tiếp dự án ... trên kho", "lấy bản edit về Resolve", hoặc muốn edit video khi máy Mac tắt.
---

# Bàn giao video Mac ↔ cloud

Lệnh: `node tools/claude-noi/kho-video.mjs` (proxy, day, keo, ds, link). Cài kho: `cloudflare/kho-video/HUONG-DAN.md`.
Thư mục làm việc `ban-giao/<dự án>/` để NGOÀI repo: repo công khai, không commit footage, proxy hay file bàn giao.

## File trong mỗi dự án

- `proxy.json`: lệnh `proxy` tự tạo, nối tên proxy với đường dẫn file gốc, fps, timecode.
- `BAN-GIAO.md`: mục tiêu, phong cách đã chốt, việc đã làm, việc còn lại, chỗ Resolve không áp được.
- `timeline.json`: bản dựng, là nguồn duy nhất đúng. Mọi mốc là **số khung hình nguyên**:

```json
{"ten":"","phien_ban":1,"fps":"30000/1001","rong":1080,"cao":1920,
 "track":[{"ten":"V1","loai":"video","doan":[
   {"id":"v1-001","proxy":"Cảnh 1.mp4","vao":120,"ra":210,"dat":0,"toc":1,"zoom":1,"x":0,"y":0,"am_db":0,"ghi_chu":""}]}],
 "chu":[{"id":"c1","noi_dung":"","dat":0,"dai":60,"kieu":""}],"marker":[{"dat":0,"ghi_chu":""}]}
```

`vao`/`ra` tính theo fps của nguồn, từ khung đầu file, `ra` không lấy khung đó. `dat`/`dai` tính theo fps timeline, từ 0.

## Trên Mac, buổi tối

1. `proxy <source> ban-giao/<dự án>`. Clip báo ⚠ fps không đều: chuyển sang bản fps cố định, thay trong timeline, rồi tạo proxy từ bản đó.
2. Ghi `timeline.json` từ timeline đang mở, viết `BAN-GIAO.md`, xuất một bản nháp 540p để so.
3. `day ban-giao/<dự án> <dự án>`, rồi `ds <dự án>` để kiểm. Chỉ báo xong khi đủ file.

## Trên cloud, ban ngày

1. Đặt `KHO_URL`. Lỗi `sai_khoa`: gọi `request_credential` cho host của kho (Bearer), không xin khoá trong chat.
2. `keo <dự án> <thư mục>`, đọc `BAN-GIAO.md`, xem khung hình và lời thoại trước khi cắt.
3. Sửa `timeline.json`, tăng `phien_ban`, render nháp 540p bằng ffmpeg từ đúng file đó, tự xem lại khung hình tại các điểm cắt.
4. `day` lên kho, gửi người dùng `link <dự án>/<bản nháp>.mp4` (ai có link đều xem được tới khi hết hạn).
5. Cập nhật `BAN-GIAO.md` sau mỗi lượt. Màu để người dùng tự làm trong Resolve.

## Trên Mac, tối về

1. `keo` về, nhân bản timeline trong Resolve, chỉ sửa trên bản nhân.
2. Áp `timeline.json` bằng file gốc theo `proxy.json`, đọc lại timeline từ Resolve và so từng đoạn: file, vào, ra, vị trí.
3. Báo rõ chỗ nào không áp được. Không render bản cuối khi chưa được yêu cầu.
