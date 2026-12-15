# VNeLaw

## 1. Cần cài trước
- [Git](https://git-scm.com/), [Node.js 20+](https://nodejs.org/), [Python 3.12](https://www.python.org/) (tích "Add to PATH")
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Điện thoại cài [Expo Go](https://expo.dev/go) (nếu chạy mobile)

## 2. Cài đặt (làm một lần)

**Tải mã nguồn**

```powershell
git clone https://github.com/leevawn131/tra-cuu-phap-luat.git
cd tra-cuu-phap-luat
```

**Bật cơ sở dữ liệu** (mở Docker Desktop trước)

```powershell
docker compose up -d
```

**Cài backend**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python.exe -c "from cryptography.fernet import Fernet; print('CONTRACT_ENCRYPTION_KEYS=' + Fernet.generate_key().decode())" | Add-Content .env
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe -m app.seed
cd ..
```

Mở `backend\.env`, điền `GROQ_API_KEY` (tạo miễn phí ở https://console.groq.com/keys) để chatbot trả lời bằng AI.

**Nạp kho luật**

1. Tải [kho-luat.dump](https://drive.google.com/file/d/1NZwqhKVLalrnbCTfB81XFhW2uDgNMUwr/view?usp=drive_link) (158 MB), đặt vào thư mục gốc dự án.
2. Chạy ở thư mục gốc:

```powershell
docker cp kho-luat.dump vnelaw-db:/tmp/kho-luat.dump
docker exec vnelaw-db pg_restore -U vnelaw -d vnelaw --data-only --disable-triggers /tmp/kho-luat.dump
```

**Cài web và mobile**

```powershell
cd frontend; npm install; copy .env.example .env; cd ..
cd mobile; npm install; copy .env.example .env; cd ..
```

## 3. Chạy

Mỗi lệnh chạy trong một cửa sổ terminal riêng. Docker Desktop phải đang mở.

| Phần | Thư mục | Lệnh |
|---|---|---|
| Cơ sở dữ liệu | gốc | `docker compose up -d` |
| Backend | `backend` | `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8010` |
| Web | `frontend` | `npm run dev` rồi mở http://localhost:5173 |
| Mobile | `mobile` | `npx expo start -c` rồi quét QR bằng Expo Go |

**Riêng mobile:** chạy `ipconfig` lấy IPv4 của Wi-Fi, sửa `mobile\.env` thành `EXPO_PUBLIC_API_URL=http://<IP>:8010`. Điện thoại phải cùng Wi-Fi với máy tính.

## 4. Tài khoản dùng thử

Tên đăng nhập `premium` hoặc `doanhnghiep`, mật khẩu `12345678`.

## 5. Lỗi hay gặp

- **Báo cổng 8010 bị chiếm:** chạy `Get-NetTCPConnection -LocalPort 8010 -State Listen | % { Stop-Process -Id $_.OwningProcess -Force }` rồi chạy lại backend.
- **Điện thoại không kết nối được:** mở PowerShell bằng quyền Administrator, chạy
  `New-NetFirewallRule -DisplayName "VNeLaw 8010" -Direction Inbound -Protocol TCP -LocalPort 8010 -Action Allow`
- **Chatbot chỉ trả câu mẫu:** kiểm tra backend đang chạy, rồi đăng xuất và đăng nhập lại.
