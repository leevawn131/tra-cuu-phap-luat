"""Kho văn bản KIỂM THỬ (không phải văn bản pháp luật thật), dùng để test RAG mà không cần tải dữ liệu."""

from app.legal.ingest import update_search_index
from app.legal.index import embed_missing
from app.models import LegalDocument, LegalUnit

DOC = "test-van-ban"
UNITS = [
    (
        "1",
        "Điều 1. Đặt cọc khi thuê nhà (kiểm thử)",
        "1",
        "Bên thuê đặt cọc để bảo đảm việc thuê nhà; tiền đặt cọc được trả lại khi hết hạn thuê nếu không có vi phạm.",
    ),
    (
        "1",
        "Điều 1. Đặt cọc khi thuê nhà (kiểm thử)",
        "2",
        "Bên thuê từ chối thuê sau khi đặt cọc thì mất tiền đặt cọc.",
    ),
    (
        "2",
        "Điều 2. Thử việc (kiểm thử)",
        None,
        "Thời gian thử việc do hai bên thỏa thuận và không quá thời hạn tối đa theo văn bản kiểm thử này.",
    ),
    (
        "3",
        "Điều 3. Báo trước khi nghỉ việc (kiểm thử)",
        None,
        "Người lao động đơn phương chấm dứt hợp đồng phải báo trước cho người sử dụng lao động.",
    ),
]


def load_legal_fixture(db) -> None:
    db.add(
        LegalDocument(
            id=DOC,
            title="Văn bản kiểm thử",
            kind="Luật",
            number="TEST/0000",
            status="Còn hiệu lực",
            field="Dân sự",
            domains=["thue-nha", "lao-dong"],
            source_name="test",
            source_url="https://example.invalid/test",
            content_sha256="x",
            summary="Dữ liệu kiểm thử",
        )
    )
    for i, (art, title, clause, text) in enumerate(UNITS):
        uid = f"{DOC}:d{art}" + (f":k{clause}" if clause else "")
        db.add(
            LegalUnit(
                id=uid,
                doc_id=DOC,
                ordinal=i,
                article_no=art,
                article_title=title,
                clause_no=clause,
                text=text,
                content_sha256=str(i),
            )
        )
    db.flush()
    update_search_index(db, DOC)
    db.commit()
    embed_missing(db)
