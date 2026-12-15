"""Mật khẩu (argon2), JWT truy cập và làm mới, mã ngẫu nhiên, mã hoá nội dung hợp đồng (Fernet)."""

import hashlib
import json
import secrets
from datetime import timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from cryptography.fernet import Fernet, InvalidToken, MultiFernet

from app.core.clock import now_utc
from app.core.config import get_settings

_ph = PasswordHasher()


def hash_password(password: str) -> str:
    return _ph.hash(password)


def verify_password(password: str, stored: str) -> bool:
    try:
        return _ph.verify(stored, password)
    except (VerificationError, InvalidHashError):
        return False


def create_access_token(user_id: int) -> str:
    s = get_settings()
    now = now_utc()
    payload = {"sub": str(user_id), "typ": "access", "iat": now, "exp": now + timedelta(minutes=s.ACCESS_TOKEN_MINUTES)}
    return jwt.encode(payload, s.SECRET_KEY, algorithm="HS256")


def read_access_token(token: str) -> int | None:
    try:
        data = jwt.decode(token, get_settings().SECRET_KEY, algorithms=["HS256"])
        return int(data["sub"]) if data.get("typ") == "access" else None
    except (jwt.PyJWTError, KeyError, ValueError):
        return None


def new_secret_token() -> str:
    return secrets.token_urlsafe(32)


def sha256(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def _fernet() -> MultiFernet:
    keys = [k.strip() for k in get_settings().CONTRACT_ENCRYPTION_KEYS.split(",") if k.strip()]
    if not keys:
        raise RuntimeError("Chưa cấu hình CONTRACT_ENCRYPTION_KEYS trong .env")
    return MultiFernet([Fernet(k) for k in keys])


def encrypt_json(data: dict) -> bytes:
    return _fernet().encrypt(json.dumps(data, ensure_ascii=False).encode())


def decrypt_json(blob: bytes) -> dict:
    try:
        return json.loads(_fernet().decrypt(bytes(blob)).decode())
    except InvalidToken as exc:
        raise RuntimeError("Không giải mã được hợp đồng: sai khoá CONTRACT_ENCRYPTION_KEYS") from exc


def rotate_blob(blob: bytes) -> bytes:
    """Mã hoá lại bằng khoá mới nhất (dùng khi xoay khoá)."""
    return _fernet().rotate(bytes(blob))
