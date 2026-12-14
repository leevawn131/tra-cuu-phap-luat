# VNeLaw mobile (Expo + TypeScript)

Ứng dụng di động VNeLaw cho bản demo, dùng Expo SDK 58 và expo-router. Cùng thương hiệu, cùng chức năng F1 đến F12 với web. Mặc định dùng dữ liệu mẫu, chạy được bằng Expo Go.

## Chạy thử (PowerShell, trong thư mục `mobile`)

```powershell
npm install
npx expo start            # quét mã QR bằng Expo Go (điện thoại và máy tính cùng mạng)
npx expo start --web      # xem nhanh trên trình duyệt (chỉ để kiểm tra giao diện)
```

## Kiểm tra mã

```powershell
npm run lint
npm run typecheck         # tsc --noEmit
```

## Đăng nhập thật (MVP)

Khi đặt `EXPO_PUBLIC_API_URL`, app đăng nhập và đăng ký qua backend thật: token lưu bằng `expo-secure-store`, tự làm mới khi hết hạn, có màn quên mật khẩu. Không đặt biến này (hoặc `EXPO_PUBLIC_DEMO_MODE=1`) thì dùng đăng nhập mô phỏng và dữ liệu mẫu.

## Nối backend (không bắt buộc)

Mặc định app dùng dữ liệu mẫu có sẵn. Để gọi backend, tạo file `.env` trong `mobile` rồi chạy lại Expo:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8010
```

Dùng địa chỉ IP của máy chạy backend (không dùng `localhost` trên điện thoại thật). Backend cần cho phép địa chỉ nguồn trong `CORS_ORIGINS` khi chạy bản web. Nếu API lỗi hoặc tắt, app tự quay về dữ liệu mẫu.

## Cấu trúc

```
app/                 màn hình (expo-router)
  (tabs)/            5 tab dưới: Trang chủ, AI pháp luật, Hợp đồng, Thông báo, Tài khoản
  ...                các màn hình khác mở từ ngăn kéo (nút 3 gạch): tra cứu, hợp đồng mẫu, văn bản, tin tức, luật sư, tiện ích, giá, đăng nhập
src/theme            màu, khoảng cách 4/8, bo góc, font Inter
src/components       Icon (MaterialIcons), ui, Screen, Drawer, ...
src/shared           kiểu dữ liệu, số liệu gói, dữ liệu mẫu, hàm tiện ích: sao chép từ web
src/api              lớp truy cập dữ liệu (dữ liệu mẫu hoặc backend)
src/state            trạng thái ứng dụng lưu bằng AsyncStorage
```

## Dùng chung với web

Thư mục `src/shared` được sao chép từ `frontend/src` (kiểu dữ liệu, `config/plans.ts`, dữ liệu mẫu, hàm tóm tắt...). Khi web đổi các file đó, chạy:

```powershell
npm run sync-shared
```

Đừng sửa tay trong `src/shared`.

## Ghi chú

- Bôi đen trên mobile: React Native không có sự kiện bôi đen cho văn bản, nên app dùng cách chạm một từ rồi chạm từ cuối để chọn đoạn, sau đó hiện bảng trượt từ dưới lên (Giải thích, Căn cứ pháp lý, Điều khoản liên quan).
- Chụp ảnh và chọn tệp hợp đồng dùng `expo-image-picker` và `expo-document-picker`. Bản demo chưa đọc nội dung tệp thật mà tạo kết quả mẫu.
- Thanh toán là màn hình mô phỏng. Thanh toán thật trên điện thoại sẽ đi qua Google Play và App Store.
- Chưa thử trên thiết bị thật hoặc trình giả lập; mới kiểm tra bằng `tsc`, `eslint` và bản web.
