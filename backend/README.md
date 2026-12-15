# VNeLaw backend (MVP)

FastAPI + PostgreSQL/pgvector (SQLAlchemy, Alembic). RAG với Groq trên văn bản pháp luật đã nạp, embedding cục bộ (fastembed), JWT, hợp đồng mã hoá, nhắc hạn và cảnh báo luật mới.

## Chạy riêng API

Xem [hướng dẫn cài đặt chung](../README.md) cho Linux và Windows. PostgreSQL chạy ở cổng 5434, Mailpit ở http://localhost:8025. Để dùng OCR trên Windows, cài Tesseract của UB Mannheim kèm tiếng Việt.

Trên Linux, chạy từ thư mục gốc dự án.

```bash
./dev.sh setup
cd backend
source .venv-linux/bin/activate
python -m uvicorn app.main:app --reload --reload-dir app --port 8010
```

Trên Windows, sau khi cài đặt theo README ở thư mục gốc, chạy trong PowerShell.

```powershell
docker compose up -d --wait
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --port 8010
```

Mở [tài liệu API](http://localhost:8010/docs). Các lệnh dưới đây chạy trong `backend` sau khi kích hoạt môi trường ảo.

`python -m app.init_dev` tạo các khóa còn thiếu, chạy Alembic với CSDL Docker mặc định và thêm tài khoản mẫu khi chưa có người dùng. Nếu dùng PostgreSQL riêng, cài pgvector, cấu hình `DATABASE_URL`, `SECRET_KEY`, `CONTRACT_ENCRYPTION_KEYS` trong `.env` rồi dùng `python -m alembic upgrade head`. Chỉ chạy `python -m app.seed` khi cần dữ liệu mẫu.

## Lệnh thường dùng
- `python -m app.legal.cli fetch|ingest|embed|reindex|update`: quản lý kho văn bản (xem [nguồn dữ liệu](../docs/NGUON-DU-LIEU.md), lần đầu tạo embedding tải mô hình khoảng 1 GB).
- `python -m app.jobs.runner reminders|law-alerts|all`: nhắc hạn (F4), cảnh báo luật mới (F5). Hoặc đặt `JOBS_INTERVAL_MINUTES`.
- `python -m tests.eval.run_eval [--no-llm] [--sleep 12]`: đánh giá AI, ghi `docs/DANH-GIA-AI.md`.
- `python -m app.export_db`: xuất CSDL ra DATABASE.txt (không in mật khẩu, nội dung hợp đồng mã hoá).

## Kiểm tra mã

Dùng riêng CSDL `vnelaw_test` vì bộ kiểm thử tạo lại schema mỗi lần chạy.

```sh
docker exec vnelaw-db psql -U vnelaw -d vnelaw -c "CREATE DATABASE vnelaw_test"   # một lần
python -m black app tests
python -m flake8 app tests
python -m pytest -q          # dùng CSDL vnelaw_test, LLM giả lập, embedding băm
```

## Chế độ demo (dự phòng)
`DEMO_MODE=1` (có thể kèm `DATABASE_URL=sqlite:///./vnelaw.db`): không gọi LLM, tự tạo bảng, tạo tài khoản demo `premium` và `doanhnghiep` (mật khẩu 12345678). Không có khoá Groq hoặc Groq quá tải: chat trả về nguyên văn các điều khoản liên quan nhất kèm trích dẫn thật.
