from cryptography.fernet import Fernet
from dotenv import dotenv_values

from app import init_dev


def test_init_env_creates_stable_keys(tmp_path, monkeypatch):
    monkeypatch.setattr(init_dev, "BACKEND_DIR", tmp_path)
    (tmp_path / ".env.example").write_text("SECRET_KEY=\nCONTRACT_ENCRYPTION_KEYS=\n", encoding="utf-8")
    path = tmp_path / ".env"

    init_dev.init_env()
    values = dotenv_values(path)
    assert len(values["SECRET_KEY"]) >= 32
    Fernet(values["CONTRACT_ENCRYPTION_KEYS"])
    init_dev.init_env()
    assert dotenv_values(path) == values


def test_init_env_preserves_existing_config(tmp_path, monkeypatch):
    monkeypatch.setattr(init_dev, "BACKEND_DIR", tmp_path)
    path = tmp_path / ".env"
    keys = ",".join(Fernet.generate_key().decode() for _ in range(2))
    path.write_text(f"GROQ_API_KEY=custom\nCONTRACT_ENCRYPTION_KEYS={keys}\nSECRET_KEY=\n", encoding="utf-8")

    init_dev.init_env()
    values = dotenv_values(path)
    assert values["SECRET_KEY"]
    assert values["CONTRACT_ENCRYPTION_KEYS"] == keys
    assert values["GROQ_API_KEY"] == "custom"
