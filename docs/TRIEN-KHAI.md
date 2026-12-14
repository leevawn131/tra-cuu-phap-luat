# Triển khai VNeLaw lên VPS

## 1. Chuẩn bị máy chủ
- VPS Ubuntu 22.04+, 2 vCPU, 4 GB RAM (mô hình embedding cần khoảng 1,5 GB RAM), 20 GB ổ đĩa.
- Cài Docker và Docker Compose. Trỏ tên miền (ví dụ vnelaw.com.vn) về IP máy chủ, mở cổng 80 và 443.

## 2. Biến môi trường
- `backend/.env`: sao chép từ `backend/.env.example`, điền `SECRET_KEY` (chuỗi ngẫu nhiên dài), `CONTRACT_ENCRYPTION_KEYS`, `GROQ_API_KEY`, `GROQ_MODEL`, SMTP thật, `APP_BASE_URL=https://<tên miền>`, `CORS_ORIGINS=https://<tên miền>`, `CORS_ORIGIN_REGEX=` (để rỗng, tắt chế độ cho phép mọi cổng localhost/LAN dùng khi phát triển).
- `.env` ở thư mục gốc: `DOMAIN=<tên miền>`, `POSTGRES_PASSWORD=<mật khẩu mạnh>`.
- Không commit các file `.env`.

## 3. Build và chạy
```bash
cd frontend && VITE_API_URL=/api npm ci && VITE_API_URL=/api npm run build && cd ..
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec backend python -m app.legal.cli update   # nạp văn bản, tạo embedding
```
Caddy tự cấp chứng chỉ HTTPS (Let's Encrypt). API nằm ở `https://<tên miền>/api`.

## 4. Sao lưu PostgreSQL
Đặt cron hằng ngày:
```bash
0 2 * * * cd /opt/vnelaw && docker compose -f docker-compose.prod.yml exec -T db pg_dump -U vnelaw vnelaw | gzip > backups/vnelaw-$(date +\%F).sql.gz
```
Giữ ít nhất 14 bản, chép ra nơi khác (ví dụ object storage). Lưu ý: nội dung hợp đồng đã mã hoá, phải sao lưu cả `CONTRACT_ENCRYPTION_KEYS` ở nơi an toàn, mất khoá là mất dữ liệu.

**Xoay khoá mã hoá:** thêm khoá mới vào ĐẦU `CONTRACT_ENCRYPTION_KEYS` (giữ khoá cũ phía sau), khởi động lại, rồi mã hoá lại dữ liệu bằng `security.rotate_blob` cho từng hợp đồng; sau đó bỏ khoá cũ.

## 5. Theo dõi
- Log JSON: `docker compose -f docker-compose.prod.yml logs -f backend`. Log không chứa nội dung hợp đồng, câu hỏi, mật khẩu.
- Kiểm tra sức khoẻ: `https://<tên miền>/api/health`.
- Cập nhật văn bản định kỳ: cron tuần `python -m app.legal.cli update` (tự tạo cảnh báo luật mới F5). Nhắc hạn F4 chạy trong backend mỗi 60 phút (`JOBS_INTERVAL_MINUTES`).

## 6. Chi phí và hạn mức Groq
- Mỗi câu hỏi tốn khoảng 2.500 token đầu vào và 200 đến 500 token đầu ra (đo khi chạy đánh giá). Theo dõi trong log `llm_usage`.
- Gói miễn phí của Groq giới hạn số yêu cầu và token mỗi phút; khi vượt, hệ thống thử lại có lùi dần rồi chuyển sang trả lời trích nguyên văn điều khoản. Với người dùng thật cần gói trả phí và đặt giới hạn chi tiêu.
- Giá và hạn mức thay đổi theo thời gian: xem trang giá của Groq trước khi ra mắt.

## 7. Việc phải làm trước khi mở cho người dùng thật
- [ ] Luật sư rà soát Điều khoản sử dụng, Chính sách bảo mật, tuyên bố không thay thế tư vấn.
- [ ] Đăng ký pháp nhân, bổ sung thông tin liên hệ và đầu mối bảo vệ dữ liệu.
- [ ] Kiểm tra tuân thủ quy định về dữ liệu cá nhân (Luật Bảo vệ dữ liệu cá nhân 2025 và văn bản hướng dẫn), đặc biệt việc chuyển dữ liệu ra nước ngoài khi gửi hợp đồng sang Groq.
- [ ] Luật sư duyệt bộ câu hỏi đánh giá `backend/tests/eval/questions.yaml` và kết quả `docs/DANH-GIA-AI.md`.
- [ ] Kiểm tra điều khoản sử dụng của Groq và của nguồn dữ liệu (Wikisource, cổng nhà nước) cho mục đích thương mại; cân nhắc lấy văn bản hợp nhất từ nguồn chính thống.
- [ ] Thay thanh toán mô phỏng bằng VNPAY thật và thanh toán trong ứng dụng.
- [ ] Kiểm thử bảo mật (OWASP), giới hạn tốc độ dùng Redis khi chạy nhiều tiến trình.
