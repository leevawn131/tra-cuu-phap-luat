"""Test chạy trên PostgreSQL + pgvector (CSDL riêng vnelaw_test), LLM giả lập, embedding băm (không tải mô hình)."""

import os

os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL", "postgresql+psycopg://vnelaw:vnelaw_dev@localhost:5434/vnelaw_test")
os.environ["LLM_PROVIDER"] = "mock"
os.environ["GROQ_API_KEY"] = ""
os.environ["EMBED_MODEL"] = "hash"
os.environ["EMBED_DIM"] = "768"
os.environ["SMTP_HOST"] = ""
os.environ["DEMO_MODE"] = "0"
os.environ["JOBS_INTERVAL_MINUTES"] = "0"
os.environ.setdefault("CONTRACT_ENCRYPTION_KEYS", "q3m4t3tQ0lKkq2wQm3tq0y8n3f3uKqk8YH2Vb8eQx0E=")
os.environ.setdefault("SECRET_KEY", "test-secret-key-du-dai-cho-hs256-0123456789")

import pytest  # noqa: E402
from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.core import ratelimit  # noqa: E402
from app.db.session import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402

from tests.fixtures import load_legal_fixture  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def _schema():
    with engine.begin() as c:
        c.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public"))
    cfg = Config(os.path.join(os.path.dirname(__file__), "..", "alembic.ini"))
    cfg.set_main_option("script_location", os.path.join(os.path.dirname(__file__), "..", "alembic"))
    command.upgrade(cfg, "head")
    with SessionLocal() as db:
        load_legal_fixture(db)
    yield


@pytest.fixture(autouse=True)
def _reset_limits():
    ratelimit.reset()


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


def register(client, email, role="user", password="matkhau123", consent=True):
    r = client.post(
        "/auth/register",
        json={
            "name": "Người dùng thử",
            "email": email,
            "password": password,
            "role": role,
            "acceptTerms": True,
            "aiConsent": consent,
        },
    )
    assert r.status_code == 201, r.text
    return r.json()


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def make_premium(client, token):
    r = client.post("/payments/mock", json={"plan": "premium", "term": "month"}, headers=auth(token))
    assert r.status_code == 200
