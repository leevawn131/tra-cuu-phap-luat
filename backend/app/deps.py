"""Phụ thuộc dùng chung: người dùng hiện tại (JWT), gói đang hiệu lực, hạn mức câu hỏi."""

from datetime import date

from fastapi import Depends, Header, Request
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.plans import PAID_FEATURES_PLANS, PLAN_LIMITS
from app.core.security import read_access_token
from app.db.session import get_db
from app.models import Usage, User


def current_user_optional(authorization: str | None = Header(default=None), db: Session = Depends(get_db)) -> User | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    uid = read_access_token(authorization[7:].strip())
    if uid is None:
        raise AppError(401, "token_expired", "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.")
    return db.get(User, uid)


def current_user(user: User | None = Depends(current_user_optional)) -> User:
    if user is None:
        raise AppError(401, "unauthorized", "Bạn cần đăng nhập")
    return user


def effective_plan(user: User | None) -> str:
    if user is None:
        return "free"
    if user.plan_expires and user.plan_expires < date.today():
        return "free"
    return user.plan


def premium_user(user: User = Depends(current_user)) -> User:
    if effective_plan(user) not in PAID_FEATURES_PLANS:
        raise AppError(403, "premium_required", "Tính năng này thuộc gói Premium")
    return user


def consented_user(user: User = Depends(current_user)) -> User:
    """Bắt buộc đã đồng ý cho phép gửi nội dung hợp đồng sang nhà cung cấp AI (Groq) trước khi tải hợp đồng lên."""
    if user.ai_consent_at is None:
        raise AppError(
            403,
            "consent_required",
            "Bạn cần đồng ý cho phép xử lý nội dung hợp đồng bằng AI (xem Chính sách bảo mật) trước khi tải lên.",
        )
    return user


def quota_subject(request: Request, user: User | None, client_id: str | None) -> str:
    if user is not None:
        return f"user:{user.id}"
    host = request.client.host if request.client else "unknown"
    return f"anon:{(client_id or '')[:60]}:{host}"


def used_today(db: Session, subject: str) -> int:
    row = db.query(Usage).filter_by(subject=subject, day=date.today().isoformat()).first()
    return row.count if row else 0


def limit_for(user: User | None) -> int:
    return PLAN_LIMITS[effective_plan(user)]


def consume(db: Session, subject: str) -> None:
    day = date.today().isoformat()
    row = db.query(Usage).filter_by(subject=subject, day=day).first()
    if row is None:
        row = Usage(subject=subject, day=day, count=0)
        db.add(row)
    row.count += 1
    db.commit()
