"""VNeLaw API (bản demo). Chạy: uvicorn app.main:app --reload"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401
from app.core.config import get_settings
from app.db.session import Base, SessionLocal, engine
from app.routers import auth, catalog, chat, mine
from app.seed import seed_catalog, seed_demo_accounts


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed_catalog(db)
        seed_demo_accounts(db)
    yield


app = FastAPI(
    title="VNeLaw API",
    version="0.1.0",
    description="Backend mỏng cho bản demo VNeLaw. Dữ liệu mẫu có nhãn minh hoạ. "
    "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Hệ thống"])
def health():
    return {"status": "ok"}


for r in (auth.router, catalog.router, chat.router, mine.router):
    app.include_router(r)
