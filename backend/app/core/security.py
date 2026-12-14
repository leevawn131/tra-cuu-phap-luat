"""Băm mật khẩu và token đăng nhập đơn giản (đủ cho demo, không dùng cho sản phẩm thật)."""

import base64
import hashlib
import hmac
import secrets
import time

from app.core.config import get_settings


def hash_password(password: str) -> str:
    salt = secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 60_000)
    return f"{salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, digest = stored.split("$", 1)
    except ValueError:
        return False
    check = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 60_000)
    return hmac.compare_digest(check.hex(), digest)


def _sign(payload: str) -> str:
    key = get_settings().SECRET_KEY.encode()
    return hmac.new(key, payload.encode(), hashlib.sha256).hexdigest()


def create_token(user_id: int) -> str:
    ttl = get_settings().TOKEN_TTL_HOURS * 3600
    payload = f"{user_id}:{int(time.time()) + ttl}"
    raw = f"{payload}:{_sign(payload)}"
    return base64.urlsafe_b64encode(raw.encode()).decode()


def read_token(token: str) -> int | None:
    try:
        raw = base64.urlsafe_b64decode(token.encode()).decode()
        uid, exp, sig = raw.split(":")
        if not hmac.compare_digest(_sign(f"{uid}:{exp}"), sig):
            return None
        if int(exp) < time.time():
            return None
        return int(uid)
    except (ValueError, UnicodeError):
        return None
