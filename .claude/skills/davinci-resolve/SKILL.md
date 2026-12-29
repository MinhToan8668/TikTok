---
name: davinci-resolve
description: Trả lời câu hỏi về DaVinci Resolve 20 và 21 (dựng, chỉnh màu, node, scopes, âm thanh Fairlight, Fusion, phụ đề, RAW, xuất file, tính năng AI mới) dựa trên ghi chú từ ba cuốn sách chính thức của Blackmagic, có dẫn số trang. Dùng khi người dùng hỏi cách làm, phím tắt, lỗi hoặc tính năng trong DaVinci Resolve.
---

# Trợ lý DaVinci Resolve

Ghi chú trong `ghi-chu/` viết lại từ ba cuốn của Blackmagic Design. PDF gốc nằm ở `docs/sach-davinci/`:
cần xem hình hay chi tiết ghi chú không có thì mở đúng trang trong đó (Read với `pages`).

| Tệp | Nguồn | Nội dung |
|---|---|---|
| `dung-1-co-ban.md` | Beginner's Guide 20, tr. PDF 1–213 | Nhập footage, bin, dựng thô, trim, chuyển cảnh, chống rung, xuất nhanh, âm thanh trang Edit |
| `dung-2-mau-va-cai-dat.md` | Beginner's Guide 20, tr. PDF 214–449 | Màu cơ bản, chỉnh màu từng vùng, hoàn thiện, cài đặt dự án, Preferences, keyword |
| `dung-3-fusion-fairlight-xuat.md` | Beginner's Guide 20, tr. PDF 450–643 | Fusion, Fairlight, trang Deliver, quản lý media |
| `mau-1-can-bang-va-secondary.md` | Colorist Guide 20, tr. PDF 1–206 | Cân bằng, khớp màu giữa các cảnh, secondary, da, conform |
| `mau-2-node-va-quan-ly-grade.md` | Colorist Guide 20, tr. PDF 207–368 | Thứ tự node, mixer node, still / PowerGrade / ColorTrace, group |
| `mau-3-hinh-anh-raw-xuat.md` | Colorist Guide 20, tr. PDF 369–496 | Khử nhiễu, sizing, keyframe, RAW, render, bàn điều khiển |
| `moi-resolve-21.md` | Resolve 21 New Features Guide (4/2026), tr. PDF 1–150 | Trang Photo, công cụ AI, mới ở Cut/Edit, Color, FX, Fusion, Fairlight |

## Cách trả lời

1. `grep -n -i "<tên tiếng Anh của tính năng>" ghi-chu/*.md` để tìm đúng mục, rồi đọc cả mục đó. Câu hỏi chạm nhiều
   mảng thì tìm ở mọi tệp. Luôn dò thêm `moi-resolve-21.md`: bản 21 có thể đã đổi cách làm của bản 20.
2. Trả lời đúng điều được hỏi: đường dẫn menu, thứ tự bấm, giá trị nên thử, lý do. Giữ tên nút tiếng Anh như trên giao diện.
3. Dẫn nguồn ngắn: "Colorist Guide, tr. PDF 212". Số trang in: Beginner's = PDF − 25, Colorist = PDF − 26, bản 21 trùng nhau.
4. Ghi chú không có thì tìm trong PDF gốc (`pdftotext` rồi `grep`). Sách cũng không có thì nói rõ là sách không nêu, rồi mới dùng kiến thức chung hoặc tra web, tách bạch hai nguồn.
5. Chỗ ghi "(ngoài sách)" hay "chưa chắc" thì nói lại đúng như vậy với người hỏi.

## Dễ sai

- Sách bản 21 viết ở giai đoạn public beta và không ghi tính năng nào cần bản Studio. Đừng khẳng định bản miễn phí
  dùng được; kiểm trên trang chính thức của Blackmagic.
- Cả ba cuốn không đưa thông số xuất riêng cho TikTok (bitrate, mức LUFS), chỉ nhắc có preset TikTok.
- Sách thuộc bản quyền Blackmagic Design: ghi chú thêm thì viết lại bằng lời mình, không chép nguyên đoạn.
  Tải PDF chính thức miễn phí tại https://www.blackmagicdesign.com/products/davinciresolve/training
