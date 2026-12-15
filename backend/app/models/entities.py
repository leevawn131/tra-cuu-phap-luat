"""Các bảng dữ liệu. Nội dung chi tiết lưu ở cột JSON (camelCase, khớp kiểu dữ liệu của frontend)."""

from datetime import date, datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    LargeBinary,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.clock import now_utc
from app.db.session import Base
from app.db.types import EmbeddingType


# ---------- Tài khoản ----------
class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(200), unique=True, index=True)
    username: Mapped[str | None] = mapped_column(String(60), unique=True, index=True, nullable=True)
    password_hash: Mapped[str] = mapped_column(String(300))
    birth_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    role: Mapped[str] = mapped_column(String(20), default="user")
    plan: Mapped[str] = mapped_column(String(20), default="free")
    plan_expires: Mapped[date | None] = mapped_column(Date, nullable=True)
    trial_used: Mapped[bool] = mapped_column(Boolean, default=False)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    tos_accepted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    ai_consent_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)  # đồng ý gửi hợp đồng sang Groq
    failed_logins: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    settings: Mapped[dict] = mapped_column(JSON, default=lambda: {"reminderDays": [7, 1], "emailNotify": True})
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(128), unique=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


class EmailToken(Base):
    """Mã xác thực email và đặt lại mật khẩu (chỉ lưu mã băm)."""

    __tablename__ = "email_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(20))  # verify | reset
    token_hash: Mapped[str] = mapped_column(String(128), unique=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    used_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class Usage(Base):
    """Số câu hỏi đã dùng trong ngày theo từng người dùng (hoặc khách)."""

    __tablename__ = "usage"
    __table_args__ = (UniqueConstraint("subject", "day"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    subject: Mapped[str] = mapped_column(String(200))
    day: Mapped[str] = mapped_column(String(10))
    count: Mapped[int] = mapped_column(Integer, default=0)


# ---------- Dữ liệu tra cứu minh hoạ (giữ làm dự phòng) ----------
class NewsRow(Base):
    __tablename__ = "news"
    id: Mapped[int] = mapped_column(primary_key=True)
    category: Mapped[str] = mapped_column(String(60), index=True)
    date: Mapped[str] = mapped_column(String(10))
    data: Mapped[dict] = mapped_column(JSON)


class DocRow(Base):
    """Văn bản minh hoạ cũ (dùng khi chưa nạp văn bản thật tương ứng)."""

    __tablename__ = "documents"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    kind: Mapped[str] = mapped_column(String(20), index=True)
    field: Mapped[str] = mapped_column(String(60), index=True)
    year: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(30))
    is_new: Mapped[bool] = mapped_column(Boolean, default=False)
    effective: Mapped[str] = mapped_column(String(10))
    data: Mapped[dict] = mapped_column(JSON)


class TemplateRow(Base):
    __tablename__ = "templates"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    kind: Mapped[str] = mapped_column(String(40), index=True)
    data: Mapped[dict] = mapped_column(JSON)


class LawyerRow(Base):
    __tablename__ = "lawyers"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)


class LawyerProfileRow(Base):
    __tablename__ = "lawyer_profiles"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


# ---------- Văn bản pháp luật thật ----------
class LegalDocument(Base):
    __tablename__ = "legal_documents"
    id: Mapped[str] = mapped_column(String(80), primary_key=True)  # slug, ví dụ blds-2015
    title: Mapped[str] = mapped_column(String(300))
    kind: Mapped[str] = mapped_column(String(30), index=True)
    number: Mapped[str | None] = mapped_column(String(60), nullable=True)
    issuer: Mapped[str | None] = mapped_column(String(120), nullable=True)
    issued_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    effective_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="Chưa xác định")
    field: Mapped[str] = mapped_column(String(60), index=True)
    domains: Mapped[list] = mapped_column(JSON, default=list)  # thue-nha, lao-dong, dich-vu-truc-tuyen...
    amends: Mapped[list] = mapped_column(JSON, default=list)
    replaced_by: Mapped[str | None] = mapped_column(String(80), nullable=True)
    source_name: Mapped[str] = mapped_column(String(120))
    source_url: Mapped[str] = mapped_column(String(500))
    raw_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    content_sha256: Mapped[str] = mapped_column(String(64))
    summary: Mapped[str] = mapped_column(Text, default="")
    fetched_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


class LegalUnit(Base):
    """Một đơn vị trích dẫn: khoản của một điều (hoặc cả điều nếu điều không chia khoản)."""

    __tablename__ = "legal_units"
    id: Mapped[str] = mapped_column(String(120), primary_key=True)  # blds-2015:d472:k1
    doc_id: Mapped[str] = mapped_column(ForeignKey("legal_documents.id", ondelete="CASCADE"), index=True)
    ordinal: Mapped[int] = mapped_column(Integer)
    chapter: Mapped[str | None] = mapped_column(String(300), nullable=True)
    section: Mapped[str | None] = mapped_column(String(300), nullable=True)
    article_no: Mapped[str] = mapped_column(String(20), index=True)
    article_title: Mapped[str] = mapped_column(String(500))
    clause_no: Mapped[str | None] = mapped_column(String(10), nullable=True)
    text: Mapped[str] = mapped_column(Text)  # nội dung khoản (kèm các điểm)
    content_sha256: Mapped[str] = mapped_column(String(64))
    embedding: Mapped[list | None] = mapped_column(EmbeddingType, nullable=True)
    embed_model: Mapped[str | None] = mapped_column(String(200), nullable=True)


class LegalChange(Base):
    """Văn bản mới, văn bản đổi nội dung hoặc đổi tình trạng hiệu lực, phát hiện khi cập nhật."""

    __tablename__ = "legal_changes"
    id: Mapped[int] = mapped_column(primary_key=True)
    doc_id: Mapped[str] = mapped_column(String(80), index=True)
    kind: Mapped[str] = mapped_column(String(20))  # new | changed | status
    unit_ids: Mapped[list] = mapped_column(JSON, default=list)
    detail: Mapped[str] = mapped_column(Text, default="")
    detected_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)
    processed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)  # đã đối chiếu hợp đồng (F5)


# ---------- Dữ liệu người dùng ----------
class ContractRow(Base):
    """Hợp đồng của người dùng. Toàn bộ nội dung được mã hoá (Fernet) trong data_enc."""

    __tablename__ = "contracts"
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    data_enc: Mapped[bytes] = mapped_column(LargeBinary)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


class Notification(Base):
    """Thông báo trong ứng dụng: nhắc hạn (F4), cảnh báo luật mới (F5), hệ thống."""

    __tablename__ = "notifications"
    __table_args__ = (UniqueConstraint("user_id", "dedupe_key"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(20))  # reminder | law_alert | system
    title: Mapped[str] = mapped_column(String(300))
    body: Mapped[str] = mapped_column(Text)
    link: Mapped[str | None] = mapped_column(String(300), nullable=True)
    data: Mapped[dict] = mapped_column(JSON, default=dict)
    relevance: Mapped[float | None] = mapped_column(Float, nullable=True)
    dedupe_key: Mapped[str] = mapped_column(String(200))
    emailed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now_utc)


class ConsultRow(Base):
    __tablename__ = "consultations"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    data: Mapped[dict] = mapped_column(JSON)
