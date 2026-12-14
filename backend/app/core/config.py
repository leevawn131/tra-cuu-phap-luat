"""Cấu hình ứng dụng, đọc từ biến môi trường hoặc file .env (xem .env.example)."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
REPO_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(BACKEND_DIR / ".env"), extra="ignore")

    # Cơ sở dữ liệu: PostgreSQL + pgvector (mặc định docker-compose, cổng 5434). SQLite chỉ dùng cho chế độ demo.
    DATABASE_URL: str = "postgresql+psycopg://vnelaw:vnelaw_dev@localhost:5434/vnelaw"
    # Chế độ demo: trả lời mẫu, không gọi LLM, cho phép SQLite. Bật bằng DEMO_MODE=1.
    DEMO_MODE: bool = False

    SECRET_KEY: str = "doi-khoa-nay-trong-file-env"  # khoá ký JWT
    ACCESS_TOKEN_MINUTES: int = 15
    REFRESH_TOKEN_DAYS: int = 30
    # Khoá mã hoá nội dung hợp đồng (Fernet). Nhiều khoá cách nhau bằng dấu phẩy: khoá đầu dùng để mã hoá, các khoá sau để giải mã khoá cũ.
    CONTRACT_ENCRYPTION_KEYS: str = ""

    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:5199,http://localhost:8081,http://localhost:19006"
    # Khi chạy trên máy: cho phép mọi cổng của localhost, 127.0.0.1 và IP mạng LAN (Vite đổi cổng, điện thoại cùng Wi-Fi).
    # Khi triển khai thật: đặt CORS_ORIGIN_REGEX= (rỗng) và chỉ ghi tên miền vào CORS_ORIGINS.
    CORS_ORIGIN_REGEX: str = r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$"
    APP_BASE_URL: str = "http://localhost:5173"  # đường dẫn web dùng trong email

    # LLM (Groq, API tương thích OpenAI). Tên mô hình đặt trong .env, chọn từ GET /models.
    LLM_PROVIDER: str = "groq"  # groq | mock
    GROQ_API_KEY: str = ""
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    LLM_TIMEOUT_SECONDS: float = 45
    LLM_MAX_RETRIES: int = 4

    # Embedding cục bộ (fastembed/ONNX). Đổi mô hình thì phải chạy lại: python -m app.legal.cli reindex
    EMBED_MODEL: str = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    EMBED_DIM: int = 768
    MODELS_CACHE_DIR: str = str(BACKEND_DIR / "models_cache")

    DATA_DIR: str = str(REPO_DIR / "data")
    TESSERACT_CMD: str = ""  # để trống thì tự tìm; ví dụ C:\Program Files\Tesseract-OCR\tesseract.exe
    UPLOAD_MAX_MB: int = 10

    # Email (dev: Mailpit trong docker-compose ở localhost:1025; để trống SMTP_HOST thì in ra console)
    SMTP_HOST: str = ""
    SMTP_PORT: int = 1025
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_TLS: bool = False
    MAIL_FROM: str = "VNeLaw <no-reply@vnelaw.local>"

    # Tác vụ nền (nhắc hạn, cảnh báo luật mới) chạy trong tiến trình API mỗi N phút. 0 = tắt (chạy bằng lệnh).
    JOBS_INTERVAL_MINUTES: int = 0

    LOG_LEVEL: str = "INFO"
    LAWYER_AUTO_APPROVE_SECONDS: int = 3

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql")

    @property
    def llm_enabled(self) -> bool:
        return not self.DEMO_MODE and self.LLM_PROVIDER == "groq" and bool(self.GROQ_API_KEY)


@lru_cache
def get_settings() -> Settings:
    return Settings()
