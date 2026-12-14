"""Thông báo: trong ứng dụng (bảng notifications), email. Push và SMS có giao diện sẵn nhưng chưa bật."""

import logging
from typing import Protocol

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.clock import now_utc
from app.models import Notification, User
from app.services.mailer import send_mail

logger = logging.getLogger("vnelaw.notify")


class Channel(Protocol):
    name: str

    def send(self, user: User, title: str, body: str, link: str | None) -> bool: ...


class EmailChannel:
    name = "email"

    def send(self, user: User, title: str, body: str, link: str | None) -> bool:
        from app.core.config import get_settings

        url = f"{get_settings().APP_BASE_URL}{link}" if link else ""
        return send_mail(user.email, f"[VNeLaw] {title}", f"{body}\n\n{url}".strip())


class PushChannel:  # chưa bật: cần Expo push token và dịch vụ gửi
    name = "push"

    def send(self, user: User, title: str, body: str, link: str | None) -> bool:
        return False


class SmsChannel:  # chưa bật: cần nhà cung cấp SMS
    name = "sms"

    def send(self, user: User, title: str, body: str, link: str | None) -> bool:
        return False


def create(
    db: Session,
    user: User,
    kind: str,
    title: str,
    body: str,
    dedupe_key: str,
    link: str | None = None,
    data: dict | None = None,
    relevance: float | None = None,
) -> Notification | None:
    """Tạo thông báo trong ứng dụng (bỏ qua nếu trùng dedupe_key) và gửi email nếu người dùng bật."""
    if db.query(Notification).filter_by(user_id=user.id, dedupe_key=dedupe_key).first():
        return None
    n = Notification(
        user_id=user.id,
        kind=kind,
        title=title,
        body=body,
        link=link,
        data=data or {},
        relevance=relevance,
        dedupe_key=dedupe_key,
    )
    db.add(n)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        return None
    if (user.settings or {}).get("emailNotify", True) and user.email_verified:
        if EmailChannel().send(user, title, body, link):
            n.emailed_at = now_utc()
    db.commit()
    return n
