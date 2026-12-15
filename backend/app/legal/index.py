"""Tạo embedding cho các đơn vị chưa có (hoặc khác mô hình) và tạo lại toàn bộ chỉ mục khi đổi mô hình."""

import logging

from sqlalchemy import or_, text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import log
from app.legal.embedder import embed, unit_embed_text
from app.models import LegalDocument, LegalUnit

logger = logging.getLogger("vnelaw.legal.index")


def embed_missing(db: Session, batch: int = 64) -> int:
    model = get_settings().EMBED_MODEL
    titles = {d.id: d.title for d in db.query(LegalDocument)}
    total = 0
    while True:
        rows = db.query(LegalUnit).filter(or_(LegalUnit.embedding.is_(None), LegalUnit.embed_model != model)).limit(batch).all()
        if not rows:
            break
        vecs = embed([unit_embed_text(titles.get(r.doc_id, ""), r.article_title, r.clause_no, r.text) for r in rows])
        for r, v in zip(rows, vecs):
            r.embedding, r.embed_model = v, model
        db.commit()
        total += len(rows)
        log(logger, "embedded", count=total)
    return total


def reindex(db: Session) -> int:
    """Xoá toàn bộ vector, đổi số chiều cột theo EMBED_DIM rồi tạo lại."""
    dim = get_settings().EMBED_DIM
    if db.bind.dialect.name == "postgresql":
        db.execute(text("DROP INDEX IF EXISTS ix_legal_units_embedding"))
        db.execute(text("UPDATE legal_units SET embedding = NULL, embed_model = NULL"))
        db.execute(text(f"ALTER TABLE legal_units ALTER COLUMN embedding TYPE vector({int(dim)})"))
        db.execute(text("CREATE INDEX ix_legal_units_embedding ON legal_units USING hnsw (embedding vector_cosine_ops)"))
        db.commit()
    else:
        db.query(LegalUnit).update({LegalUnit.embedding: None, LegalUnit.embed_model: None})
        db.commit()
    return embed_missing(db)
