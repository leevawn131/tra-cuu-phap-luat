"""Cấu hình ứng dụng, đọc từ biến môi trường hoặc file .env."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "sqlite:///./vnelaw.db"
    SECRET_KEY: str = "doi-khoa-nay-trong-file-env"
    TOKEN_TTL_HOURS: int = 24 * 7
    # Địa chỉ dev của web (Vite) và mobile (Expo web). Phân tách bằng dấu phẩy.
    CORS_ORIGINS: str = (
        "http://localhost:5173,http://localhost:5199,http://127.0.0.1:5173,"
        "http://localhost:8081,http://localhost:19006"
    )
    # Khoá LLM (không bắt buộc). Không có khoá thì chat trả lời mẫu.
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-haiku-5-5"
    # Hồ sơ luật sư được duyệt tự động (mô phỏng) sau bấy nhiêu giây.
    LAWYER_AUTO_APPROVE_SECONDS: int = 3

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
