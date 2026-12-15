"""Chuẩn bị cấu hình và CSDL Docker cục bộ cho môi trường phát triển."""

import secrets

from alembic import command
from alembic.config import Config
from cryptography.fernet import Fernet
from dotenv import dotenv_values, set_key
from sqlalchemy.engine import make_url

from app.core.config import BACKEND_DIR, get_settings


def init_env():
    path = BACKEND_DIR / ".env"
    if not path.exists():
        path.touch(mode=0o600, exist_ok=False)
        path.write_bytes((BACKEND_DIR / ".env.example").read_bytes())
    values = dotenv_values(path)
    if not values.get("SECRET_KEY"):
        set_key(path, "SECRET_KEY", secrets.token_hex(32))
    if not values.get("CONTRACT_ENCRYPTION_KEYS"):
        set_key(path, "CONTRACT_ENCRYPTION_KEYS", Fernet.generate_key().decode())


def main():
    init_env()
    url = make_url(get_settings().DATABASE_URL)
    if url.host not in ("localhost", "127.0.0.1", "::1") or url.port != 5434 or url.database != "vnelaw":
        raise SystemExit("Chỉ tự khởi tạo CSDL dev vnelaw tại localhost:5434. Kiểm tra DATABASE_URL.")

    command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")
    from app.db.session import SessionLocal
    from app.models import User
    from app.seed import seed_catalog, seed_demo_accounts

    with SessionLocal() as db:
        if db.query(User.id).first() is None:
            seed_catalog(db)
            seed_demo_accounts(db)


if __name__ == "__main__":
    main()
