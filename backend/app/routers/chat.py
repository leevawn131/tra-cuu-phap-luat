from fastapi import APIRouter, Depends, Header, HTTPException, Request
from sqlalchemy.orm import Session

from app.ai.chat_service import answer_question
from app.db.session import get_db
from app.deps import (
    consume,
    current_user_optional,
    effective_plan,
    limit_for,
    quota_subject,
    used_today,
)
from app.models import User
from app.schemas import ChatIn, ChatOut, QuotaOut

router = APIRouter(tags=["Chat"])


def _quota(db: Session, subject: str, user: User | None) -> QuotaOut:
    limit = limit_for(user)
    return QuotaOut(
        left=max(0, limit - used_today(db, subject)),
        limit=limit,
        plan=effective_plan(user),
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
    """Hỏi đáp pháp lý có trích dẫn. Mỗi câu hỏi trừ 1 lượt trong ngày (Free 10, Premium và Doanh nghiệp 200)."""
    subject = quota_subject(request, user, x_client_id)
    q = _quota(db, subject, user)
    if q.left <= 0:
        raise HTTPException(
            status_code=429,
            detail="Bạn đã hết lượt hỏi hôm nay. Hãy nâng cấp gói hoặc quay lại vào ngày mai.",
        )
    answer, source = answer_question(db, body.question)
    consume(db, subject)
    return ChatOut(
        text=answer["text"],
        citations=answer["citations"],
        follow_ups=answer["followUps"],
        suggest_lawyer=bool(answer.get("suggestLawyer")),
        quota=_quota(db, subject, user),
        source=source,
    )
