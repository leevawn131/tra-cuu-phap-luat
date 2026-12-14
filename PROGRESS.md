# Tiến độ VNeLaw

Nhánh: `vanduc`. Chưa push. Đọc file này đầu phiên mới và làm tiếp từ mục chưa tick.

## Giai đoạn A. Web (frontend/)
- [x] A2. Tra cứu: /hop-dong, /van-ban (+ con, chi tiết), /tin-tuc (+ chi tiết), /hop-dong-mau (+ trình soạn), tìm kiếm trang chủ
- [x] A3. AI pháp luật: chatbot (F1), tóm tắt (F2), bôi đen hỏi (F3)
- [x] A4. Hợp đồng của tôi (F4) và Thông báo (F5)
- [x] A5. Hỗ trợ pháp lý (F6, F12)
- [x] A6. Tiện ích (F10)
- [x] A7. Bảng giá, đăng nhập, đăng ký, tài khoản, thanh toán mô phỏng, giới thiệu
- [x] A8. Rà soát toàn bộ, rút gọn font icon, thử 5 kích thước

## Giai đoạn B. Backend (backend/)
- [x] B1. FastAPI + SQLite + Alembic, model, seed
- [x] B2. Endpoint, test, README, chạy thử
- [x] B3. Lớp client API ở frontend, nối trang, thử bật và tắt backend

## Giai đoạn C. Mobile (mobile/)
- [x] C1. Khung Expo, theme, điều hướng (ngăn kéo + tab)
- [x] C2. Trang chủ, Bảng giá, chatbot
- [x] C3. Tóm tắt, bôi đen hỏi, Hợp đồng của tôi, Thông báo
- [x] C4. Luật sư, đặt lịch, Hợp đồng mẫu, văn bản, tin tức, tiện ích
- [x] C5. Đăng nhập, tài khoản, thanh toán mô phỏng, lint và tsc

## Kết thúc
- [x] Tắt dev server của mình (Vite 5199, Expo 8081, backend 8000)
- [x] Cập nhật CLAUDE.md theo thực tế
- [x] Báo cáo cuối

## Quyết định tự chọn
- Tra cứu hợp đồng (`/hop-dong`) là tra cứu loại hợp đồng và điều khoản thường gặp (kho mẫu), kèm lối tắt sang tóm tắt và bôi đen hỏi. Soạn hợp đồng nằm ở `/hop-dong-mau` (F7).
- Chi tiết văn bản ở `/van-ban/xem/:id` (tránh trùng với `/van-ban/luat`...). `/ho-tro` chuyển sang `/ho-tro/luat-su`.
- Luật và bộ luật thật chỉ nêu tên, số hiệu, ngày hiệu lực (chắc chắn); nghị định, thông tư, nghị quyết là dữ liệu minh hoạ có nhãn và số hiệu dạng 00/0000. Căn cứ trong câu trả lời mẫu chỉ nêu Điều khoản đã biết chắc (BLDS 2015 Điều 117, 328, 385, 472; BLLĐ 2019 Điều 24, 25, 34, 35), không trích nguyên văn.
- Mức phạt giao thông và phạt nguội không bịa số: kết quả ghi "[chưa có dữ liệu thật]". Tính thời hiệu chỉ cộng khoảng thời gian người dùng nhập.
- Người dùng chưa đăng nhập vẫn dùng gói Free; trang cần tài khoản (thanh toán, tài khoản) mời đăng nhập. Đăng nhập là mô phỏng: email chưa đăng ký sẽ được tạo tạm với vai trò Người dùng.
- Dùng thử Premium 7 ngày chọn sẵn khi đăng ký (có thể bỏ chọn); mã giới thiệu từ 4 ký tự trở lên cộng thêm 7 ngày (mô phỏng, không kiểm tra mã).
- Lượt hỏi: mỗi lần hỏi chat, tóm tắt, hoặc bôi đen hỏi đều trừ 1 lượt; xem "Điều khoản liên quan" không trừ. Lượt tính theo ngày, lưu trên trình duyệt.
- F3 bôi đen: điều khoản liên quan xác định theo thẻ từ khoá của điều khoản. Lưu hợp đồng soạn từ mẫu và thêm hợp đồng mới đều là Premium.
- Thêm hợp đồng (F4) không đọc tệp thật: tạo thông tin trích xuất mẫu, đánh dấu một số trường "Cần kiểm tra".
- Hồ sơ luật sư tự duyệt sau 3 giây (mô phỏng), có nút "Làm mới trạng thái"; trang Dành cho luật sư chỉ mở cho tài khoản vai trò Luật sư.
- Thẻ quảng cáo luật sư có nhãn "Quảng cáo" và xếp lên đầu danh sách; chatbot không đọc dữ liệu quảng cáo.
- Font icon rút gọn bằng `npm run icons` (cần mạng); font Material Symbols còn 12 KB (trước 5,4 MB). Khi thêm icon mới hãy chạy lại lệnh này.
- Trang Giới thiệu gom 3 mục (Về VNeLaw, Chính sách bảo mật, Tuyên bố) trong một trang có neo `#bao-mat`, `#tuyen-bo`.

### Quyết định tự chọn (backend)
- Seed lấy từ cùng dữ liệu mẫu của web (xuất sang `backend/app/seed_data/*.json`), nên web và backend khớp nhau.
- Số liệu gói ở backend (`app/core/plans.py`) trùng `frontend/src/config/plans.ts`; có test so khớp hai bên.
- Khách chưa đăng nhập tính hạn mức theo header `X-Client-Id`; người dùng đã đăng nhập tính theo tài khoản.
- Web: đọc dữ liệu qua API rồi tự quay về dữ liệu mẫu khi backend tắt. Ghi dữ liệu (hợp đồng, tư vấn, hồ sơ luật sư, gói) vẫn lưu cục bộ làm nguồn chính và đẩy lên API kiểu cố gắng hết sức khi đã đăng nhập bằng API. Chưa có đồng bộ hai chiều khi đăng nhập lại ở máy khác.
- Phần gọi LLM thật (OpenAI, Claude) đã viết nhưng chưa thử vì không có khoá API.

### Quyết định tự chọn (mobile)
- Dùng Expo SDK 58 (bản `create-expo-app` hiện tại) và expo-router; ngăn kéo tự viết bằng Modal và Animated (không dùng gesture-handler hay reanimated) để dễ chạy trong Expo Go.
- Dùng chung với web bằng cách sao chép `frontend/src/{types,config/plans,data,lib,state/context}` sang `mobile/src/shared` (`npm run sync-shared`), vì Metro không import trực tiếp từ thư mục ngoài dự án.
- Lớp API của mobile viết riêng (AsyncStorage thay localStorage): mặc định dữ liệu mẫu, đặt `EXPO_PUBLIC_API_URL` để gọi backend, lỗi thì quay về dữ liệu mẫu. Mobile chưa đẩy dữ liệu ghi (hợp đồng, tư vấn) lên backend.
- Bôi đen (F3): chạm từ đầu rồi từ cuối để chọn đoạn, hiện bảng trượt từ dưới lên, vì React Native không có sự kiện bôi đen cho Text.
- Icon dùng `@expo/vector-icons` (MaterialIcons), có bảng đổi tên cho vài icon khác tên so với Material Symbols của web.
- Font Inter (qua `@expo-google-fonts/inter`) thay cho Google Sans Flex.
- Mobile mới kiểm tra bằng `tsc`, `eslint` và bản web (Expo web + trình duyệt); chưa thử trên điện thoại thật hay trình giả lập.
- Đã xoá các file template không cần (`LICENSE`, `.claude/`) sinh ra bởi `create-expo-app`; giữ `AGENTS.md` (hướng dẫn cho AI về Expo).


## Đợt bổ sung theo báo cáo DASTKN03 (quản lý hợp đồng, giá, tài khoản demo)
- [x] Đối chiếu giá với báo cáo: Premium 59.000/590.000, Doanh nghiệp 199.000/1.990.000 (gói năm trả 10 tháng, dùng 12 tháng); luật sư 190.000 đ/tháng (đăng ký hồ sơ) và 490.000 đ/tháng (ưu tiên hiển thị, tính thêm). Thay cho số cũ trong CLAUDE.md (399.000, 99.000/699.000, 100.000 một lần, gói Normal/Max/Ultra).
- [x] Quản lý hợp đồng (mục 6.1.4): thêm bằng dán/tải tệp có trích xuất, sửa, mốc nhắc hạn, đánh dấu xử lý, gia hạn, chấm dứt, xoá, tải về, tìm nhanh, sắp xếp, nhắc hạn theo cài đặt 7 và 1 ngày (web, mobile, backend).
- [x] Gói Doanh nghiệp: quản lý thành viên trong đơn vị, nhãn "Ưu tiên" cho tư vấn.
- [x] Tài khoản demo `premium`, `doanhnghiep` (mật khẩu 12345678) ở backend và chế độ không backend; xuất `DATABASE.txt`.

### Quyết định tự chọn (đợt bổ sung)
- Khi báo cáo và CLAUDE.md lệch nhau, lấy báo cáo làm chuẩn vì Đức yêu cầu thử đúng theo file Word. Chưa có số tiền "ưu đãi theo số lượng" cho Doanh nghiệp (báo cáo chỉ nêu nguyên tắc), giữ nhãn "dự kiến".
- Báo cáo nói "một số ngày" cho ưu đãi giới thiệu và "thời gian ngắn" cho dùng thử: giữ 7 ngày (khớp bài đăng "Premium miễn phí một tuần đầu tiên").
- Tệp .txt được đọc thật khi thêm hợp đồng; PDF, Word, ảnh chưa đọc được trong bản demo (cần dịch vụ OCR và đọc tệp thật).
- Hợp đồng của gói Doanh nghiệp chưa chia sẻ giữa các thành viên (mới có danh sách thành viên).
- Web tải hợp đồng từ backend khi đăng nhập bằng API; mobile chưa nối backend cho phần này.
