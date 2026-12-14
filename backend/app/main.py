"""VNeLaw API (MVP). Chạy: uvicorn app.main:app --reload --port 8010"""

import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app import models  # noqa: F401
from app.core.config import get_settings
from app.core.errors import install_error_handlers
from app.core.logging import RequestLogMiddleware, setup_logging
from app.db.session import Base, SessionLocal, engine
from app.routers import auth, catalog, chat, mine
from app.seed import seed_catalog, seed_demo_accounts


@asynccontextmanager
async def lifespan(_: FastAPI):
    setup_logging()
    s = get_settings()
    if len(s.SECRET_KEY) < 32 and not s.DEMO_MODE:
        import logging

        logging.getLogger("vnelaw.security").warning(
            "SECRET_KEY quá ngắn (dưới 32 ký tự): token đăng nhập có thể bị giả mạo. "
            'Tạo khoá mới bằng: python -c "import secrets; print(secrets.token_hex(32))"'
        )
    if not s.is_postgres:  # chế độ demo SQLite: tự tạo bảng. PostgreSQL dùng Alembic.
        Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed_catalog(db)
        if s.DEMO_MODE or not s.is_postgres:
            seed_demo_accounts(db)
    task = None
    if s.JOBS_INTERVAL_MINUTES > 0:
        from app.jobs.runner import scheduler

        task = asyncio.create_task(scheduler(s.JOBS_INTERVAL_MINUTES))
    yield
    if task:
        task.cancel()


app = FastAPI(
    title="VNeLaw API",
    version="0.2.0",
    description="Backend MVP của VNeLaw: RAG trên văn bản pháp luật đã nạp, tài khoản JWT, hợp đồng mã hoá. "
    "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.",
    lifespan=lifespan,
)
install_error_handlers(app)
app.add_middleware(RequestLogMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_origin_regex=get_settings().CORS_ORIGIN_REGEX or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Hệ thống"])
def health():
    """Tình trạng dịch vụ: CSDL, số văn bản đã nạp, chế độ LLM. Không lộ khoá hay cấu hình nhạy cảm."""
    s = get_settings()
    out = {
        "status": "ok",
        "database": "ok",
        "dialect": engine.dialect.name,
        "llm": "groq" if s.llm_enabled else "mock",
        "demoMode": s.DEMO_MODE,
    }
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
            out["legalDocuments"] = db.query(models.LegalDocument).count()
            out["legalUnits"] = db.query(models.LegalUnit).count()
            out["embedded"] = db.query(models.LegalUnit).filter(models.LegalUnit.embedding.isnot(None)).count()
    except Exception:  # noqa: BLE001
        out.update(status="degraded", database="error")
    return out


for r in (auth.router, catalog.router, chat.router, mine.router):
    app.include_router(r)
