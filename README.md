# VNeLaw

Trợ lý pháp lý thông minh: tra cứu văn bản pháp luật, hỏi đáp AI có trích dẫn căn cứ, tóm tắt/quản lý hợp đồng và kết nối luật sư.

Nếu chưa có mã nguồn, tải dự án bằng Git.

```sh
git clone -b vanduc-mvp https://github.com/leevawn131/tra-cuu-phap-luat.git
cd tra-cuu-phap-luat
```

## Linux

Cài các công cụ sau trước khi chạy.

- [Node.js](https://nodejs.org/) kèm npm. Khuyến nghị bản 24.x từ 24.3 trở lên để dùng cho cả web và mobile.
- Docker Engine có plugin Compose v2 hỗ trợ `--wait`.
- [uv](https://docs.astral.sh/uv/) hoặc Python 3.12 có `venv` và `pip`. Với `uv`, script tự tìm hoặc tải Python 3.12 kể cả khi Python hệ thống là phiên bản khác.

Từ thư mục gốc dự án, chạy một lệnh cho cả lần đầu và các lần sau.

```bash
./dev.sh
```

Mở [web](http://localhost:5173), [tài liệu API](http://localhost:8010/docs) hoặc [kiểm tra kết nối CSDL](http://localhost:8010/health). Nhấn **Ctrl+C** để dừng web và API. Chạy `docker compose down` nếu muốn dừng cả PostgreSQL và Mailpit mà vẫn giữ dữ liệu.

- Script chờ PostgreSQL và Mailpit sẵn sàng, cài thư viện vào `backend/.venv-linux` và `frontend/node_modules`, tạo các file `.env` còn thiếu, chạy migration và tạo tài khoản mẫu khi CSDL chưa có người dùng.
- Chạy `./dev.sh setup` để cài lại thư viện và chuẩn bị CSDL mà không mở web hay API. Giữ lại `backend/.env` để giải mã được hợp đồng đã lưu.
- Nếu Docker báo thiếu quyền, kiểm tra `docker compose ps` chạy được bằng tài khoản hiện tại. Không cần chạy toàn bộ script bằng `sudo`.
- Trên Ubuntu/Debian, có thể cài thêm `sudo apt install tesseract-ocr tesseract-ocr-vie` để đọc ảnh và PDF quét.
- Nếu cổng bị chiếm, dùng `ss -ltnp | grep -E ':(5173|8010) '` để xác định ứng dụng đang chạy.

### Điện thoại cùng Wi-Fi (tùy chọn)

Dừng phiên `./dev.sh` trước đó rồi chạy `API_HOST=0.0.0.0 ./dev.sh` trên mạng tin cậy. Dùng `ip -4 addr` để xem IPv4 của card Wi-Fi. Trong terminal khác, từ thư mục gốc chạy các lệnh sau, thay IP ví dụ bằng IPv4 vừa tìm.

```bash
cd mobile
npm ci
EXPO_PUBLIC_API_URL=http://192.168.1.10:8010 npm start
```

Quét mã QR bằng [Expo Go](https://expo.dev/go). Nếu máy có tường lửa, kiểm tra quyền truy cập từ điện thoại đến API cổng 8010 và Expo cổng 8081.

## Windows (PowerShell)

Cài Git, Node.js kèm npm, Python 3.12 (chọn Add to PATH) và [Docker Desktop](https://www.docker.com/products/docker-desktop/). Mở Docker Desktop rồi chạy từ thư mục gốc.

```powershell
docker compose up -d --wait
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m app.init_dev
cd ..\frontend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
cd ..
```

Mỗi lần chạy, dùng `docker compose up -d --wait` ở thư mục gốc rồi mở terminal riêng cho từng phần.

| Phần | Thư mục | Lệnh |
|---|---|---|
| Backend | `backend` | `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8010` |
| Web | `frontend` | `npm run dev` rồi mở http://localhost:5173 |
| Mobile (tùy chọn) | `mobile` | `npm ci` lần đầu, sau đó `npm start` |

Với mobile, dùng `ipconfig` để xem IPv4 của Wi-Fi. Sao chép `mobile\.env.example` thành `mobile\.env`, đặt `EXPO_PUBLIC_API_URL=http://<IP>:8010` rồi khởi động lại Expo. Điện thoại cần cùng Wi-Fi với máy tính.

Nếu cổng 8010 bị chiếm, kiểm tra tiến trình bằng `Get-NetTCPConnection -LocalPort 8010 -State Listen`. Nếu điện thoại không kết nối được, kiểm tra Windows Firewall cho phép truy cập API từ mạng Wi-Fi riêng.

## Tài khoản và kho luật trên cả hai hệ điều hành

Dùng tài khoản mẫu **premium** hoặc **doanhnghiep**, mật khẩu **12345678**. Cấu hình này chỉ dùng để phát triển trên máy cá nhân.

Web và API chạy được với dữ liệu mẫu. Để tra cứu kho luật đầy đủ, tải [kho-luat.dump](https://drive.google.com/file/d/1NZwqhKVLalrnbCTfB81XFhW2uDgNMUwr/view?usp=drive_link) (158 MB), đặt ở thư mục gốc rồi chạy một lần sau khi đã khởi tạo CSDL.

```sh
docker cp kho-luat.dump vnelaw-db:/tmp/kho-luat.dump
docker exec vnelaw-db pg_restore -U vnelaw -d vnelaw --data-only --disable-triggers /tmp/kho-luat.dump
```

Kiểm tra `legalDocuments` và `legalUnits` tại [/health](http://localhost:8010/health). Để chatbot gọi AI, điền [GROQ_API_KEY](https://console.groq.com/keys) trong `backend/.env` rồi khởi động lại API. Xem thêm [hướng dẫn backend](backend/README.md).

## Phát triển web (frontend)

- `frontend` dùng `VITE_API_URL=/api` và chuyển tiếp `/api` tới `http://127.0.0.1:8010` qua `frontend/vite.config.ts`.
- Khi thêm tên icon Material Symbols mới trong `frontend/src`, chạy `npm run icons`, `npm run lint` và `npm run build` trong thư mục `frontend/`.
