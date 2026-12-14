"""Phụ thuộc dùng chung: người dùng hiện tại, gói đang hiệu lực, hạn mức câu hỏi."""

from datetime import date

from fastapi import Depends, Header, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.plans import PAID_FEATURES_PLANS, PLAN_LIMITS
from app.core.security import read_token
from app.db.session import get_db
from app.models import Usage, User


def current_user_optional(
    authorization: str | None = Header(default=None), db: Session = Depends(get_db)
) -> User | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    uid = read_token(authorization[7:].strip())
    return db.get(User, uid) if uid else None


def current_user(user: User | None = Depends(current_user_optional)) -> User:
    if user is None:
        raise HTTPException(status_code=401, detail="Bạn cần đăng nhập")
    return user


def effective_plan(user: User | None) -> str:
    if user is None:
        return "free"
    if user.plan_expires and user.plan_expires < date.today():
        return "free"
    return user.plan


def premium_user(user: User = Depends(current_user)) -> User:
    if effective_plan(user) not in PAID_FEATURES_PLANS:
        raise HTTPException(status_code=403, detail="Tính năng này thuộc gói Premium")
    return user


def quota_subject(request: Request, user: User | None, client_id: str | None) -> str:
    if user is not None:
        return f"user:{user.id}"
    host = request.client.host if request.client else "unknown"
    return f"anon:{client_id or host}"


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
