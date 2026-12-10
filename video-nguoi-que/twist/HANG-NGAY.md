# Mỗi ngày một phim — sổ tay cho phiên chạy tự động

Phiên chạy theo lịch làm trọn một short cho kênh **Twist Everything** (tiếng Anh, 60–70 giây, 1080×1920) rồi gửi file
cho người dùng. Không ai trả lời giữa chừng: tự quyết, không hỏi, không đăng lên đâu cả.

## 0. Chuẩn bị

1. Xưởng phim nằm ở nhánh `claude/epic-pascal-yqblb2`. Nếu thư mục `video-nguoi-que/twist/` chưa có, chạy
   `git fetch origin claude/epic-pascal-yqblb2 && git merge --no-edit FETCH_HEAD`.
2. `cd video-nguoi-que/twist && bash caidat.sh` (three.js, thư viện nhân vật, Kokoro, whisper).
3. `bash da-lam.sh` để xem các đề tài đã làm. Số phim mới = số lớn nhất + 1 (viết hai chữ số, gọi là `NN`).

## 1. Kịch bản (đọc `../PHAN TICH MAU RICKS CLIPS.md` mục 2, 7, 8 trước)

- Truyện ngụ ngôn quanh **một nguyên lý vật lý phản trực giác có hậu quả nhìn thấy được** (gãy, sập, đổ, nổ, trôi).
  Không trùng nguyên lý với phim cũ. Không lấy cốt truyện, câu chữ của kênh khác.
- 210–230 từ. Câu mở là hành động lạ có con số. Câu hai bắt đầu "You see,". Không đặt tên: he / his rival / the landlord.
- Có đối thủ làm bản "đúng, hoàn hảo", một câu chế giễu có hình ảnh, một hạn chót, một câu tự giễu của người kể,
  lời giải thích là phép so sánh đời thường ngay trước cú trả giá, câu cuối rơi vào đối thủ rồi dừng. Không bài học.
- Ghi vào `../NN - TÊN PHIM (EN).md`: lời đọc, phần nào có thật / hư cấu (phải kiểm chứng phần có thật), ghi chú dựng.
- Lời đọc để riêng `work/loiNN.txt`, mỗi câu hoặc cụm câu một đoạn, cách nhau một dòng trống.

## 2. Giọng và mốc chữ

`python3 giong.py NN work/loiNN.txt` → `work/voiceNN.wav`, `work/tuNN.json`. Đích 3,3–3,8 từ/giây; chậm thì tăng
tham số tốc độ (mặc định 1.1). Kiểm số từ nhận được gần bằng số từ trong lời.

## 3. Dựng hình — lấy `web/phim08/` làm khuôn

- `web/phimNN/world.js`: thế giới mới cho đúng bối cảnh truyện. Giữ `TWO_TONE = true`, `PBR = false` (bản vẽ tay:
  màu phẳng rực, viền mực). Vật nào cũng dựng theo **hình thật** của nó (xem cừu, núi, sóng ở phim 08), không ghép
  từ khối cầu / trụ. Rải đạo cụ dày: cỏ bụi, hoa, hàng rào, đèn, nhà xa, đá.
- `web/phimNN/story.js`: `CUT` theo giây của chữ đầu câu trong `tuNN.json`; bốn kiểu ánh sáng đổi theo nhịp truyện
  (trưa → hoàng hôn → đêm lúc giải thích → bình minh); máy quay đổi khung mỗi 2–3 giây; giữ `noi()` (lia nối cảnh cùng
  ánh sáng) và chớp sáng khi đổi ánh sáng. Khung đầu tiên phải có người đang làm hành động của câu mở.
- Mỗi câu một hình minh hoạ đúng nghĩa đen; đạo cụ gánh câu đùa (con chuột ở phim 08). Không cảnh nào chỉ có tường / nền.
- Nhân vật lấy từ `web/dan.js` (`DAN`); thêm trang phục mới thì sửa ở đó rồi `cat web/toonbase.js web/dan.js > web/toon.js`.
- `amNN.py` chép từ `am08.py`: đổi mốc nhạc và hiệu ứng theo truyện, `DUR`, tên file giọng (`work/voiceNN.wav`).

## 4. Kiểm trước khi render

1. Hai khung mỗi cảnh: `HASH="?phim=NN" node render.mjs stills/t "<danh sách khung>" && python3 sheet.py stills/t stills/sheet_t.jpg 10`,
   mở ảnh ra xem. Sửa tới khi: thấy rõ nhân vật chính, không máy quay chui vào vật, không khung nào chỉ có nền,
   cú trả giá ở cuối đọc được ngay.
2. `python3 amNN.py && python3 phude.py work/tuNN.json work/phudeNN.ass`.

## 5. Render và xuất

`rm -rf frames && bash render-nhanh.sh NN <TOTAL> 3` (khoảng 0,7 giây máy cho mỗi khung hình), rồi
`bash xuat.sh NN <ten-phim>-nhap1`. Dòng kiểm tra đứng hình / đen phải trống. Xuất thêm một ảnh tổng hợp và xem lại.

## 6. Giao

- Commit (tiếng Việt, mô tả kết quả) và push nhánh của phiên. `out/`, `frames/`, `work/` không vào git.
- Gửi file MP4 cho người dùng kèm: tiêu đề (3 lựa chọn), mô tả, hashtag, tag, bình luận ghim, ghi chú
  "Altered or synthetic content: Yes", và danh sách thật thà những chỗ còn yếu.
- Trả lời bằng tiếng Anh, ngắn. Nếu hỏng giữa chừng: nói rõ hỏng ở bước nào, gửi thứ đã có (kịch bản, ảnh).

## 7. Phim dựng bằng Blender: render cách khung cho nhanh

Máy cloud chỉ có 4 nhân CPU, không GPU (Cycles khoảng 13–25 giây mỗi khung 540×960). Mặc định render **bước 2**
(tham số cuối của `blender/phimNN.py`, vd. `-- <cảnh> framesNN 540 10 2`), xong chạy
`python3 blender/lap-khung.py NN framesNN <tổng khung>` để lấp khung lẻ bằng cách trộn hai khung kề nhau trong cùng
cảnh, nhanh gấp đôi. Cảnh có chuyển động nhanh (vỡ băng, ngã) thì render bước 1 riêng cảnh đó.
Khi máy Mac của người dùng (Apple M4, có Blender) nối vào phiên qua Remote Control thì render nặng chạy ở đó (GPU Metal).

### Render trên Mac (đã thử 09/12/2026: Blender 5.3.1, GPU Metal khoảng 2 giây mỗi khung 540×960)

Thư mục `~/Downloads/TwistRender` trên Mac là bản clone thưa (sparse) của nhánh này; Node 22 để trong
`TwistRender/tools/`, Chromium của Playwright ở `~/Library/Caches/ms-playwright`. Mỗi lần dùng:
1. Ở máy cloud: commit + push. Trên Mac: `git fetch --depth 1 origin <nhánh> && git checkout FETCH_HEAD`.
2. `cat web/toonbase.js web/dan.js > web/toon.js`, rồi `node the.mjs work/theNN work/theNN.json` và `python3 blender/dienNN.py`
   (PATH thêm `TwistRender/tools/node-v22.12.0-darwin-arm64/bin`). Giọng không chép sang Mac: dien.py đọc `work/vangNN.json`
   (độ lớn giọng từng khung, tạo ở máy cloud rồi commit cùng `theNN.json`, `mapNN.json`).
3. `python3 tai-mo-hinh.py <tên>...` tải mô hình Poly Haven nếu thiếu.
4. Render: `TMXK_GPU=METAL BLENDER=/Applications/Blender.app/Contents/MacOS/Blender RA=framesNN BUOC=1 bash blender/renderNN.sh`.
   `blender/tuongthich.py` lo khác biệt Blender 4.x/5.x (compositor, bầu trời) và chọn GPU.
5. Âm thanh trên Mac: chép file mp3 ElevenLabs vào `work/elNN.mp3`, `CHI_GIONG=1 python3 giong-ngoai.py NN work/elNN.mp3 <nhanh> <nghi>`
   đúng tham số đã dùng ở máy cloud (phim 11: `1.2 0.3`, ra 68,0 s), rồi `python3 amNN.py`. Lệnh chạy nền trên Mac bị dừng sau
   30 phút: chạy lại `renderNN.sh` với các cảnh còn lại (khung đã có được bỏ qua).
