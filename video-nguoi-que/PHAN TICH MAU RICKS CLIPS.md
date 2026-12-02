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

## 7. Đọc lại 5 kịch bản mẫu: chỗ mình đã hiểu sai (2026-12-01)

Người dùng chê ba kịch bản của mình (bọc giáp, nuôi chuột, bán tháp Eiffel) chưa đủ cuốn. Đọc lại
lời 5 video mẫu thì thấy mình đi sai hướng: mình kể lại **giai thoại có thật**, còn họ viết
**truyện ngụ ngôn dựng quanh một nguyên lý** (vật lý hoặc tâm lý) mà người xem chưa biết.

| Video mẫu | Nguyên lý giấu trong truyện | Đối thủ làm "đúng" | Cú trả giá ở câu cuối |
|---|---|---|---|
| Tàu lượn | vòng lộn hình giọt nước, không phải hình tròn | chép y hệt rồi bóp méo vòng của anh ta | xe của đối thủ lao xuống đáy vòng tròn hoàn hảo |
| Đường ray | sắt nở vì nhiệt, phải chừa khe | đặt ray khít, êm ru, về đích trước | ray "hoàn hảo" bật ngang đúng lúc tàu chạy lên |
| Xe tên lửa | thuốc súng + mũi tên | cả đồn mài kiếm | 82 mũi tên bắn ra cùng lúc |
| Cái cây | mắt nhìn đâu tay lái theo đó | gắn mũi tên nhấp nháy, rồi chặt cây | cảnh sát trưởng đâm vào gốc cây |
| Chuông mộ | (không có: truyện đen thuần tuý) | cả phố đùn nhau đi xem | chuông ngừng kêu; căn nhà thuộc về bà vợ |

Công thức đúng:

1. Một nguyên lý phản trực giác, **có hậu quả nhìn thấy được** (gãy, sập, nổ, đâm).
2. Nhân vật chính là kẻ yếu thế, làm một việc **trông ngu ngốc**; người xem không biết vì sao.
3. Một đối thủ hoặc ông sếp làm phiên bản **hoàn hảo, hợp lý**, và suốt truyện có vẻ thắng.
4. Nhân vật chính bị bẽ mặt bằng chi tiết cụ thể, buồn cười ("the clickety-clack line").
5. Một ngày hẹn: khai trương, quân địch tới, ngày nóng nhất.
6. Lời giải thích là **một phép so sánh đời thường**, một hai câu, đặt ngay trước cú trả giá.
7. Câu cuối rơi vào đối thủ, cắt đúng khoảnh khắc va chạm. Không bài học.
8. Giọng kể có câu chêm tự giễu ("Does he know what he's doing? Not really.") và một hai câu thoại mỉa.

Ba kịch bản cũ của mình thiếu mục 1, 3, 6, 7: không có nguyên lý nhìn thấy được, không có đối thủ
làm bản hoàn hảo, giải thích dài, kết bằng ý thông minh chứ không bằng sự việc.

## 8. So hai phim đã làm với mẫu: bối cảnh, lời, tốc độ (2026-12-02)

Nguồn: 5 video mẫu ở trên + bản đo 20 short trong `.claude/skills/cartoon-3d-short/references/` (STYLE_BIBLE.md, reports/motion.md)
+ số đo hai giọng đọc của mình (`twist/work/tu06.json`, `tu07.json`).

| Mục | Mẫu | Phim 06 / 07 của mình | Việc phải đổi |
|---|---|---|---|
| Tốc độ đọc | 3,3–3,7 từ/giây (trung vị 3,7) | 2,58 / 2,62 từ/giây | giọng nhanh hơn khoảng 35% |
| Khoảng nghỉ giữa câu | tổng dưới 1 giây cả video | 17,8 / 18,0 giây (38 lần nghỉ trên 0,25 s) | cắt khoảng lặng còn ~0,12 s |
| Độ dài | 60–66 s với 210–235 từ | 88 s (226 từ) / 96 s (251 từ) | lời ≤ 220 từ, đích 60–65 s |
| Nguyên lý | vật lý, hậu quả thấy được (gãy, sập, nổ, đâm) | 06: có cú đâm; 07: tâm lý, kết bằng một tờ khiếu nại | chọn nguyên lý vật lý có cú kết nhìn thấy |
| Bối cảnh | nghề và thời cụ thể, có nguy hiểm: đường sắt, công viên, đồn lính, miền Tây | thị trấn / sảnh văn phòng chung chung | chỗ có gió, nước, lửa, độ cao; được mất là mạng sống hoặc cả gia sản |
| Cắt cảnh | gần như không cắt cứng; chuyển bằng máy quay | chớp trắng mỗi lần đổi nơi | bám theo vật, lia nhanh, bay xuyên |
| Máy quay | chỉ ~10% khung đứng yên; cú chuyển ~23 khung, vào ra đều; đẩy vào liên tục; 3 lần nghiêng mỗi 10 s | giữ một khung 8–10 s, trôi chậm | mỗi 2–3 s một cú chuyển, thêm nghiêng |
| Nhân vật lúc đứng yên | đứng im hẳn; đổi nét mặt tức thì, trước chữ 0–3 khung | lúc nào cũng nhún nhẹ | bỏ nhún, chỉ diễn khi có việc |
| Ánh sáng | đổi theo nhịp truyện: trưa → hoàng hôn → xanh đêm lúc giải thích | gần như một kiểu suốt phim | ba kiểu ánh sáng mỗi phim |
