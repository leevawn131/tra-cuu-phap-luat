"""Kiểu cột dùng chung giữa PostgreSQL và SQLite."""

from sqlalchemy import JSON
from sqlalchemy.types import TypeDecorator

from app.core.config import get_settings

try:
    from pgvector.sqlalchemy import Vector
except ImportError:  # pragma: no cover
    Vector = None


class EmbeddingType(TypeDecorator):
    """vector(n) trên PostgreSQL; danh sách JSON trên SQLite (chế độ demo, không tìm kiếm vector)."""

    impl = JSON
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql" and Vector is not None:
            return dialect.type_descriptor(Vector(get_settings().EMBED_DIM))
        return dialect.type_descriptor(JSON())

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        return [float(x) for x in value]
