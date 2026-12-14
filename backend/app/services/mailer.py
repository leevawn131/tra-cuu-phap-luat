"""Gửi email qua SMTP (dev: Mailpit ở localhost:1025, xem thư tại http://localhost:8025). Không cấu hình SMTP thì in ra console."""

import logging
import smtplib
from email.message import EmailMessage

from app.core.config import get_settings
from app.core.logging import log

logger = logging.getLogger("vnelaw.mail")


def send_mail(to: str, subject: str, body: str) -> bool:
    s = get_settings()
    if not s.SMTP_HOST:
        print(f"\n--- EMAIL (chưa cấu hình SMTP) ---\nTới: {to}\nTiêu đề: {subject}\n\n{body}\n---\n")
        return True
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = s.MAIL_FROM, to, subject
    msg.set_content(body + "\n\n--\nVNeLaw. Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.")
    try:
        with smtplib.SMTP(s.SMTP_HOST, s.SMTP_PORT, timeout=15) as smtp:
            if s.SMTP_TLS:
                smtp.starttls()
            if s.SMTP_USER:
                smtp.login(s.SMTP_USER, s.SMTP_PASSWORD)
            smtp.send_message(msg)
        log(logger, "mail_sent", subject_len=len(subject))
        return True
    except (OSError, smtplib.SMTPException) as exc:
        log(logger, "mail_failed", error=type(exc).__name__)
        return False
