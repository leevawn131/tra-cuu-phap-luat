# VNeLaw backend (bản demo)

FastAPI + SQLite (SQLAlchemy, Alembic). Đổi CSDL chỉ cần sửa `DATABASE_URL` trong `.env`.
Dữ liệu mẫu có nhãn minh hoạ. Chat trả lời mẫu khi không có khoá LLM.

## Chạy lần đầu (PowerShell, trong thư mục `backend`)

```powershell
python -m venv .venv                      # bỏ qua nếu đã có .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env               # chỉnh nếu cần
.\.venv\Scripts\alembic.exe upgrade head  # tạo bảng
.\.venv\Scripts\python.exe -m app.seed    # nạp dữ liệu mẫu (chạy lại an toàn)
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Mở http://localhost:8000/docs để xem và thử API. Khi khởi động, ứng dụng cũng tự tạo bảng và nạp dữ liệu mẫu nếu CSDL còn trống.

## Tài khoản demo và xuất CSDL

`python -m app.seed` tạo hai tài khoản (mật khẩu chung `12345678`): `premium` (gói Premium) và `doanhnghiep` (gói Doanh nghiệp), mỗi tài khoản có 4 hợp đồng mẫu và thông báo luật mới. Đăng nhập bằng tên đăng nhập hoặc email.

```powershell
.\.venv\Scripts\python.exe -m app.export_db   # ghi toàn bộ CSDL ra DATABASE.txt ở thư mục gốc repo
```

## Kiểm tra mã

```powershell
.\.venv\Scripts\python.exe -m black app tests
.\.venv\Scripts\python.exe -m flake8 app tests
.\.venv\Scripts\python.exe -m pytest -q
```

## API chính

| Nhóm | Endpoint | Ghi chú |
|---|---|---|
| Hệ thống | `GET /health` | |
| Tài khoản | `POST /auth/register`, `POST /auth/login`, `GET /me`, `POST /me/trial`, `POST /payments/mock` | Token dạng Bearer. Thanh toán là mô phỏng |
| Tra cứu | `GET /news`, `GET /documents`, `GET /templates`, `GET /dictionary`, `GET /lawyers` (và `/{id}`) | Lọc bằng query `q`, `kind`, `field`, `year`... |
| Chat | `POST /chat`, `GET /chat/quota` | Free 10 câu/ngày, Premium và Doanh nghiệp 200. Khách gửi header `X-Client-Id` |
| Của tôi (Premium) | `GET/POST /contracts`, `PATCH/DELETE /contracts/{id}`, `GET /reminders`, `GET /alerts`, `POST /alerts/{id}/read` | Free nhận 403 |
| Tư vấn | `GET/POST /consultations`, `POST /consultations/{id}/messages`, `POST /consultations/{id}/save` | Luật sư trả lời tự động (minh hoạ) |
| Luật sư | `POST /lawyers/profile`, `GET /lawyers/profile/me`, `POST /lawyers/profile/promo` (ưu tiên hiển thị) | Hồ sơ tự duyệt sau vài giây (mô phỏng) |

Khoá JSON dùng camelCase để khớp frontend và mobile.

## Gắn LLM thật

Thêm `OPENAI_API_KEY` hoặc `ANTHROPIC_API_KEY` vào `.env`. Lớp gọi LLM nằm riêng ở `app/ai/llm.py`; không có khoá hoặc gọi lỗi thì tự quay về trả lời mẫu. Phần gọi LLM thật chưa được thử vì chưa có khoá.

## Cấu trúc

```
app/main.py          khởi tạo FastAPI, CORS
app/core/            cấu hình, số liệu gói (khớp frontend/src/config/plans.ts), bảo mật
app/db/, app/models/ kết nối và bảng dữ liệu
app/routers/         các nhóm endpoint
app/ai/              lớp LLM và truy xuất nguồn (mẫu)
app/seed.py          nạp dữ liệu mẫu từ app/seed_data/*.json
alembic/             migration
tests/               pytest
```
