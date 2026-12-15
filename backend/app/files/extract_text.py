"""Trích văn bản từ tệp: PDF (pypdf, PDF quét thì OCR), DOCX (python-docx), ảnh (Tesseract tiếng Việt), HTML, TXT."""

import io
import logging
import shutil
from dataclasses import dataclass

from app.core.config import get_settings
from app.core.errors import AppError

logger = logging.getLogger("vnelaw.files")

ALLOWED = {
    "pdf": (b"%PDF",),
    "docx": (b"PK\x03\x04",),
    "png": (b"\x89PNG",),
    "jpg": (b"\xff\xd8\xff",),
    "jpeg": (b"\xff\xd8\xff",),
    "html": (),
    "htm": (),
    "txt": (),
}


@dataclass
class Extracted:
    text: str
    pages: int
    ocr_used: bool
    kind: str


def _ext(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def validate_upload(filename: str, data: bytes) -> str:
    """Kiểm tra loại tệp (đuôi và chữ ký nhị phân) và dung lượng trước khi xử lý."""
    ext = _ext(filename)
    if ext not in ALLOWED:
        raise AppError(415, "unsupported_file", "Định dạng không được hỗ trợ. Hãy dùng PDF, DOCX, JPG, PNG hoặc TXT.")
    max_mb = get_settings().UPLOAD_MAX_MB
    if len(data) > max_mb * 1024 * 1024:
        raise AppError(413, "file_too_large", f"Tệp quá lớn (giới hạn {max_mb} MB).")
    if not data:
        raise AppError(400, "empty_file", "Tệp rỗng.")
    sigs = ALLOWED[ext]
    if sigs and not any(data.startswith(s) for s in sigs):
        raise AppError(415, "bad_signature", "Nội dung tệp không khớp với định dạng của tên tệp.")
    return ext


def _tesseract():
    try:
        import pytesseract
    except ImportError as exc:  # pragma: no cover
        raise AppError(503, "ocr_unavailable", "Chưa cài thư viện OCR (pytesseract).") from exc
    cmd = get_settings().TESSERACT_CMD or shutil.which("tesseract") or r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    pytesseract.pytesseract.tesseract_cmd = cmd
    try:
        langs = pytesseract.get_languages(config="")
    except Exception as exc:  # noqa: BLE001
        raise AppError(
            503,
            "ocr_unavailable",
            "Máy chủ chưa cài Tesseract OCR nên chưa đọc được ảnh hoặc PDF quét. Hãy dán nội dung văn bản.",
        ) from exc
    if "vie" not in langs:
        raise AppError(503, "ocr_no_vietnamese", "Tesseract chưa có gói ngôn ngữ tiếng Việt (vie).")
    return pytesseract


def ocr_image(img) -> str:
    return _tesseract().image_to_string(img, lang="vie")


def extract_text(filename: str, data: bytes) -> Extracted:
    ext = validate_upload(filename, data)
    if ext == "txt":
        return Extracted(data.decode("utf-8", errors="replace"), 1, False, "txt")
    if ext in ("html", "htm"):
        from bs4 import BeautifulSoup

        return Extracted(BeautifulSoup(data, "html.parser").get_text("\n"), 1, False, "html")
    if ext == "docx":
        from docx import Document

        doc = Document(io.BytesIO(data))
        parts = [p.text for p in doc.paragraphs]
        for t in doc.tables:
            for row in t.rows:
                parts.append(" | ".join(c.text for c in row.cells))
        return Extracted("\n".join(parts), 1, False, "docx")
    if ext in ("png", "jpg", "jpeg"):
        from PIL import Image

        return Extracted(ocr_image(Image.open(io.BytesIO(data))), 1, True, "image")
    # PDF: thử lớp chữ trước, trang nào gần như không có chữ thì OCR
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(data))
    texts, need_ocr = [], []
    for i, page in enumerate(reader.pages):
        t = page.extract_text() or ""
        texts.append(t)
        if len(t.strip()) < 40:
            need_ocr.append(i)
    ocr_used = False
    if need_ocr:
        import pypdfium2 as pdfium

        pdf = pdfium.PdfDocument(data)
        for i in need_ocr[:30]:  # giới hạn số trang OCR mỗi lần
            img = pdf[i].render(scale=2).to_pil()
            texts[i] = ocr_image(img)
            ocr_used = True
    return Extracted("\n".join(texts), len(reader.pages), ocr_used, "pdf")
