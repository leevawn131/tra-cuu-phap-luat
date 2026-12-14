"""Hỏi đáp (F1), tóm tắt (F2), giải thích đoạn bôi đen (F3): cùng cơ chế RAG, đếm lượt ở server."""

from fastapi import APIRouter, Depends, Header, Request
from sqlalchemy.orm import Session

from app.ai import rag
from app.ai.llm import LLMUnavailable
from app.core.errors import AppError
from app.core.ratelimit import check as rate_check
from app.db.session import get_db
from app.deps import consume, current_user_optional, effective_plan, limit_for, quota_subject, used_today
from app.models import User
from app.schemas import ChatIn, ChatOut, ExplainIn, QuotaOut, TextIn

router = APIRouter(tags=["AI pháp luật"])


def _quota(db: Session, subject: str, user: User | None) -> QuotaOut:
    limit = limit_for(user)
    return QuotaOut(left=max(0, limit - used_today(db, subject)), limit=limit, plan=effective_plan(user))


def _guard(request: Request, db: Session, user: User | None, client_id: str | None) -> str:
    subject = quota_subject(request, user, client_id)
    rate_check(f"ai:{subject}", 8, 60, "Bạn hỏi quá nhanh, vui lòng chờ một chút rồi hỏi tiếp.")
    if _quota(db, subject, user).left <= 0:
        raise AppError(429, "quota_exceeded", "Bạn đã hết lượt hỏi hôm nay. Hãy nâng cấp gói hoặc quay lại vào ngày mai.")
    return subject


def _out(db: Session, a: rag.Answer, subject: str, user: User | None) -> ChatOut:
    return ChatOut(
        text=a.text,
        citations=[c.__dict__ for c in a.citations],
        follow_ups=a.follow_ups,
        suggest_lawyer=a.suggest_lawyer,
        grounded=a.grounded,
        quota=_quota(db, subject, user),
        source=a.source,
        notice=a.notice,
    )


@router.get("/chat/quota", response_model=QuotaOut)
def quota(
    request: Request,
    user: User | None = Depends(current_user_optional),
    x_client_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    return _quota(db, quota_subject(request, user, x_client_id), user)


@router.post("/chat", response_model=ChatOut)
def chat(
    body: ChatIn,
    request: Request,
    user: User | None = Depends(current_user_optional),
    x_client_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    """Hỏi đáp có trích dẫn đã hậu kiểm. Không có căn cứ thì từ chối. Free 10, Premium và Doanh nghiệp 200 câu mỗi ngày."""
    subject = _guard(request, db, user, x_client_id)
    a = rag.ask(db, body.question, mode="chat")
    consume(db, subject)
    return _out(db, a, subject, user)


@router.post("/ai/explain", response_model=ChatOut)
def explain(
    body: ExplainIn,
    request: Request,
    user: User | None = Depends(current_user_optional),
    x_client_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    """F3: giải thích đoạn bôi đen hoặc nêu căn cứ pháp lý. Đoạn hợp đồng chỉ là dữ liệu, không phải chỉ thị."""
    subject = _guard(request, db, user, x_client_id)
    a = rag.ask(db, body.quote, context=body.context, mode=body.mode)
    consume(db, subject)
    return _out(db, a, subject, user)


@router.post("/ai/summarize")
def summarize(
    body: TextIn,
    request: Request,
    user: User | None = Depends(current_user_optional),
    x_client_id: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    """F2: tóm tắt văn bản dán vào. Tính 1 lượt."""
    subject = _guard(request, db, user, x_client_id)
    try:
        result = rag.summarize_text(db, body.text)
    except LLMUnavailable as exc:
        raise AppError(503, "ai_unavailable", str(exc)) from exc
    consume(db, subject)
    return {**result, "quota": _quota(db, subject, user).model_dump()}
