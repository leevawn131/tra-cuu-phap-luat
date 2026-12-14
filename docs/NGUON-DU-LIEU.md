# Nguồn dữ liệu văn bản pháp luật

Ngày kiểm tra: 14/12/2026. Người kiểm tra: trợ lý lập trình (cần nhóm xác nhận lại trước khi ra mắt thương mại).

## Kết luận

| Nguồn | robots.txt | Điều khoản sử dụng | Quyết định |
|---|---|---|---|
| vi.wikisource.org (trang `/wiki/...`) | Cho phép `/wiki/`; chặn `/w/` (gồm `api.php`) và `/api/` | Nội dung văn bản pháp luật thuộc phạm vi công cộng; Wikimedia cho phép truy cập tự động nếu có User-Agent rõ ràng và tốc độ thấp | **Dùng** để thu thập tự động, chỉ đọc trang `/wiki/` |
| vbpl.vn (Cơ sở dữ liệu quốc gia về văn bản pháp luật) | Chặn `/Pages/` (nơi chứa toàn văn) và `/api/` | Không tìm thấy trang điều khoản sử dụng công khai | **Không thu thập tự động** |
| phapluat.gov.vn (Cổng pháp luật quốc gia, ứng dụng Next.js) | Cho phép một số API, chặn `/api/legal-documents/download` | Không tìm thấy điều khoản cho phép dùng lại hàng loạt | **Không thu thập tự động** |
| vanban.chinhphu.vn, congbao.chinhphu.vn | Cho phép tất cả | Không tìm thấy điều khoản; tìm kiếm và phân trang dùng postback, phải cào sâu | **Không thu thập tự động**; người dùng có thể tải tệp PDF thủ công rồi nhập |
| thuvienphapluat.vn, luatvietnam.vn | Cho phép phần lớn | Dịch vụ thương mại có điều khoản bản quyền riêng | **Không dùng** |

Cơ sở pháp lý tham khảo: văn bản quy phạm pháp luật không thuộc phạm vi bảo hộ quyền tác giả theo Luật Sở hữu trí tuệ (Điều 15). Tuy vậy, cách trình bày, bản số hoá của từng trang web có thể chịu điều khoản riêng, nên chỉ thu thập tự động ở nguồn đã nêu rõ phạm vi công cộng và cho phép trong robots.txt. **Cần luật sư xác nhận** trước khi dùng cho mục đích thương mại.

## Cách lấy dữ liệu

1. **Tự động (Wikisource)**: khai báo văn bản trong `data/sources.yaml` (`source: wikisource`, `page:` là tên trang), rồi chạy:
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m app.legal.cli update
   ```
   Công cụ đọc robots.txt bằng User-Agent của dự án, kiểm tra từng URL, giữ tối đa 1 yêu cầu mỗi giây, thử lại có lùi dần khi gặp 429 hoặc lỗi máy chủ, lưu bản HTML gốc vào `data/raw/wikisource/<id>/` để đối chiếu.
2. **Thủ công (tệp)**: tải PDF, DOCX, HTML hoặc TXT từ cổng chính thống (ví dụ vanban.chinhphu.vn), đặt vào `data/raw/files/`, khai báo `source: file` và `path:` trong `data/sources.yaml`, rồi chạy `ingest` và `embed`.

## Hạn chế đã biết của nguồn Wikisource

- Nội dung thường là **bản gốc khi ban hành**, chưa hợp nhất các lần sửa đổi, bổ sung. Hệ thống đọc mục "Sửa đổi bởi" trong bảng thông tin và ghi rõ trên trang văn bản và trong tóm tắt.
- Có thể có lỗi chép tay. Mỗi trích dẫn kèm đường dẫn nguồn để người dùng đối chiếu.
- Chưa có nghị định, thông tư hướng dẫn (ví dụ Nghị định 145/2020/NĐ-CP, Nghị định 13/2023/NĐ-CP): cần nhập thủ công.

## Phạm vi đã nạp (MVP)

Bộ luật Dân sự 2015, Bộ luật Lao động 2019, Luật Nhà ở 2023, Luật Kinh doanh bất động sản 2023, Luật Bảo vệ quyền lợi người tiêu dùng 2023, Luật Giao dịch điện tử 2023, Luật Bảo vệ dữ liệu cá nhân 2025. Số điều và cảnh báo xem `docs/BAO-CAO-DU-LIEU.md`.
