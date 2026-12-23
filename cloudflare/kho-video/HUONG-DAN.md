# Kho video tạm trên Cloudflare R2

Mac gửi proxy và file bàn giao lên kho, Claude trên cloud lấy về edit rồi gửi lại timeline. File gốc không rời khỏi Mac.

## Cài một lần

1. Trên [dash.cloudflare.com](https://dash.cloudflare.com) mở **R2** và bật dịch vụ (cần thêm phương thức thanh toán; miễn phí trong 10 GB mỗi tháng).
2. Trên Mac, trong thư mục `cloudflare/kho-video` (cần Node):

```bash
npx wrangler login
npx wrangler r2 bucket create kho-video
npx wrangler r2 bucket lifecycle add kho-video xoa-sau-30-ngay --expire-days 30 --abort-multipart-days 1
npx wrangler deploy
```

3. Tạo khoá, lưu trên Mac rồi đưa cho Worker (thay `url` bằng địa chỉ lệnh deploy in ra):

```bash
(umask 077; printf '{"url":"https://kho-video.TAI-KHOAN.workers.dev","key":"%s"}\n' "$(openssl rand -hex 32)" > ~/.kho-video.json)
node -p "JSON.parse(require('fs').readFileSync(require('os').homedir()+'/.kho-video.json')).key" | npx wrangler secret put KHO_KEY
```

4. Kiểm tra: `node tools/claude-noi/kho-video.mjs ds` phải in `Tổng: 0.0 MB`.
5. Trên cloud: Claude mở form nhập khoá cho host `kho-video.TAI-KHOAN.workers.dev` (kiểu Bearer). Dán khoá vào form đó, **không dán vào chat**.

File tự xoá sau 30 ngày. Đổi khoá: làm lại bước 3 và nhập lại ở bước 5; link xem đã gửi cũng hết tác dụng.

## Lệnh

Chạy `node tools/claude-noi/kho-video.mjs` để xem danh sách lệnh. Tạo proxy cần `ffmpeg`.
