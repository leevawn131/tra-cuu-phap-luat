# VNeLaw backend (MVP)

FastAPI + PostgreSQL/pgvector (SQLAlchemy, Alembic). RAG với Groq trên văn bản pháp luật đã nạp, embedding cục bộ (fastembed), JWT, hợp đồng mã hoá, nhắc hạn và cảnh báo luật mới.

## Cần chuẩn bị
| Thứ | Cách cài | Ghi chú |
|---|---|---|
| Docker Desktop | docker.com | Chạy PostgreSQL + pgvector và Mailpit. Không có Docker: cài PostgreSQL 16+ và extension pgvector, sửa DATABASE_URL |
| Python 3.12 | python.org | |
| Tesseract OCR + gói `vie` | Bản Windows của UB Mannheim, chọn thêm Vietnamese | Đọc ảnh và PDF quét. Không có thì báo lỗi rõ ràng, vẫn dán được văn bản |
| Khoá Groq | console.groq.com | Đặt GROQ_API_KEY trong .env. Không có thì chạy chế độ dự phòng |

## Chạy lần đầu (PowerShell)
```powershell
cd D:\CODE	ra-cuu-phap-luat
docker compose up -d                                   # PostgreSQL cổng 5434, Mailpit http://localhost:8025
cd backend
python -m venv .venv                                    # nếu chưa có
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env                             # điền khoá
.\.venv\Scriptslembic.exe upgrade head
.\.venv\Scripts\python.exe -m app.legal.cli update      # tải văn bản (Wikisource), nạp, tạo embedding (lần đầu tải mô hình ~1 GB)
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8010
```
API: http://localhost:8010/docs. Tài liệu nguồn dữ liệu: `docs/NGUON-DU-LIEU.md`.

## Lệnh thường dùng
- `python -m app.legal.cli fetch|ingest|embed|reindex|update`: quản lý kho văn bản (thêm văn bản ở `data/sources.yaml`).
- `python -m app.jobs.runner reminders|law-alerts|all`: nhắc hạn (F4), cảnh báo luật mới (F5). Hoặc đặt `JOBS_INTERVAL_MINUTES`.
- `python -m tests.eval.run_eval [--no-llm] [--sleep 12]`: đánh giá AI, ghi `docs/DANH-GIA-AI.md`.
- `python -m app.export_db`: xuất CSDL ra DATABASE.txt (không in mật khẩu, nội dung hợp đồng mã hoá).

## Kiểm tra mã
```powershell
docker exec vnelaw-db psql -U vnelaw -d vnelaw -c "CREATE DATABASE vnelaw_test"   # một lần
.\.venv\Scripts\python.exe -m black app tests
.\.venv\Scripts\python.exe -m flake8 app tests
.\.venv\Scripts\python.exe -m pytest -q          # dùng CSDL vnelaw_test, LLM giả lập, embedding băm
```

## Chế độ demo (dự phòng)
`DEMO_MODE=1` (có thể kèm `DATABASE_URL=sqlite:///./vnelaw.db`): không gọi LLM, tự tạo bảng, tạo tài khoản demo `premium` và `doanhnghiep` (mật khẩu 12345678). Không có khoá Groq hoặc Groq quá tải: chat trả về nguyên văn các điều khoản liên quan nhất kèm trích dẫn thật.
