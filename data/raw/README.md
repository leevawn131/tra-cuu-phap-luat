# Dữ liệu gốc (không commit)

- `wikisource/<id>/` : bản HTML gốc tải từ vi.wikisource.org bằng `python -m app.legal.cli fetch`, lưu để đối chiếu.
- `files/` : đặt tệp văn bản pháp luật bạn tự tải (PDF, DOCX, HTML, TXT) rồi khai báo trong `data/sources.yaml` với `source: file`.

Mọi thứ trong thư mục này (trừ file README) đã nằm trong `.gitignore`.
