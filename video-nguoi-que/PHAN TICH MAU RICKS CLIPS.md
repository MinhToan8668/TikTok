# Phân tích 5 video mẫu Ricks Clips

Nguồn: 5 short người dùng gửi ngày 2026-12-01 (chuông mộ, vòng lộn tàu lượn, xe tên lửa,
cái cây bên đường, khe hở đường ray). Bản xem là 360×640, 30 fps. Số cú cắt đếm bằng
bộ dò đổi cảnh của ffmpeg (ngưỡng 0,35) nên chỉ là ước lượng.

## 1. Số đo

| Video | Dài | Số từ | Từ/phút | Cú cắt cứng |
|---|---|---|---|---|
| Chuông mộ | 59,6 s | 217 | 219 | 0 |
| Tàu lượn | 63,2 s | 236 | 224 | 1 |
| Xe tên lửa | 66,9 s | 235 | 211 | 0 |
| Cái cây | 59,5 s | 218 | 220 | 6 |
| Đường ray | 65,2 s | 212 | 195 | 1 |

Chốt cho mình: 210–235 từ, 60–66 giây, gần như không cắt cứng.

## 2. Cách viết lời

- Câu mở là một hành động lạ, cụ thể, 8–14 từ, có con số hoặc vật thật:
  "He drilled 82 holes into the wood", "He saw gaps into a railroad every 39 feet".
- Câu thứ hai gần như luôn bắt đầu bằng "You see," và nêu ngay cái được mất.
- Không đặt tên nhân vật. Chỉ "he", "his rival", "his boss", "the sheriff", "his wife".
- Kể ở thì hiện tại, câu ngắn, nối bằng But / So / Then / Meanwhile.
- Cái được mất lớn: chết, phá sản, thua trận, tai nạn.
- Luôn có một người chế giễu nói đúng một câu ngắn, có hình ảnh:
  "Are we fighting them or grating cheese?", "Even your gaps know you were wrong."
- Leo thang bằng hành động thấy được, không bằng số liệu hay phần trăm.
- Hai kiểu kết:
  - Kiểu A (cái cây): hỏi "So how does this keep happening?" → "Well, it's called…" → một hình chốt.
  - Kiểu B (tên lửa, đường ray, tàu lượn, chuông mộ): giải thích lồng trong chuyện, câu cuối là
    hậu quả cho kẻ chế giễu hoặc một cú lật, rồi dừng ngay. Thường chỉ gợi, không tả hết.
- Không lời chào, không kêu gọi theo dõi, không bài học.

## 3. Hình

- Cảnh mở đầu nào cũng có một người đang làm một hành động (đóng búa, khoan, cưa, nằm trong quan tài)
  ngay ở khung đầu tiên; đó là thứ giữ người xem, không mở bằng đồ vật hay toàn cảnh trống.

- Nhân vật: đầu tròn trắng rất to, viền đen dày hơi run tay, mắt là chấm / bầu dục đen với mí sụp,
  mày dày, thân hình viên thuốc, tay chân que. Quần áo có hoạ tiết và đường may, luôn có mũ hoặc
  phụ kiện theo thời đại. Có ký hiệu cảm xúc: giọt mồ hôi, khói bốc, mặt đổi màu khi tức.
- Mặt nhân vật ăn màu ánh sáng của cảnh (đêm thì tím xanh, hoàng hôn thì hồng).
- Bối cảnh 3D rất dày chi tiết: cỏ, đá, gỗ có vân, hàng rào, đèn lồng, mây, nhiều nhân vật phụ.
- Ánh sáng kịch tính và đổi theo nhịp truyện: ngày → đêm → bình minh; đèn ấm trên nền xanh lạnh,
  tia sáng xuyên cửa sổ.
- Mỗi câu một hình mới, khoảng 1,5–3 giây đổi hình một lần.

## 4. Camera

- Một cú máy gần như liền mạch: camera bay từ chủ thể này sang chủ thể khác thay cho cắt.
- Góc mạnh: nhìn thẳng từ trên xuống, góc thấp sát cỏ, nghiêng máy, cận mặt chiếm 2/3 khung.
- Ống kính góc rộng, tiền cảnh lướt qua sát máy.
- Hay dùng mặt cắt (cắt ngang lòng đất, cận lỗ khoan) để cho thấy thứ lời đang nói.

## 5. Phụ đề

- Chữ trắng đậm, bo tròn, viền đen dày, có bóng nhẹ.
- 1–3 từ mỗi lần, canh giữa, nằm ở khoảng 70% chiều cao khung.
- Cỡ chữ nhỏ, không che mặt nhân vật.

## 6. Bản thử của mình còn cách mẫu bao xa

| Hạng mục | Mẫu | Bản thử 8 giây | Việc cần làm |
|---|---|---|---|
| Kịch bản | hành động lạ, không tên, không số liệu | có tên, có phần trăm, cái được mất nhỏ | đã viết lại (bản v2) |
| Bối cảnh | dày chi tiết, có vân | hộp màu phẳng | thêm vân, đạo cụ, cây cỏ, mây |
| Ánh sáng | đổi ngày / đêm, đèn ấm | một kiểu nắng | dựng 3 thời điểm: sáng, đêm, sáng hôm sau |
| Camera | bay liền, góc mạnh | lùi + lướt ngang | thêm góc trên xuống, góc thấp, cận mặt |
| Nhân vật phụ | đám đông | 3 người | dùng đủ 12 người làm khách xếp hàng |
| Phụ đề | 1–3 từ, viền đen | chưa có | làm sau khi có giọng |
| Nét vẽ | hơi run tay | đều, sạch | thêm độ run cho viền |
