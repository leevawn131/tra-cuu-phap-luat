"""Truy xuất nguồn (mẫu) và tạo câu trả lời có trích dẫn."""

import json
from functools import lru_cache
from pathlib import Path

from sqlalchemy.orm import Session

from app.ai.llm import MockLLM, Source, get_llm
from app.models import DocRow

SEED = Path(__file__).resolve().parent.parent / "seed_data" / "chat.json"


@lru_cache
def _load() -> dict:
    return json.loads(SEED.read_text(encoding="utf-8"))


def retrieve(question: str) -> dict:
    """Chọn chủ đề phù hợp nhất theo từ khoá. Đây là bước truy xuất mẫu thay cho RAG thật."""
    q = question.lower()
    data = _load()
    for topic in data["topics"]:
        if any(k in q for k in topic["keys"]):
            return topic["answer"]
    return data["fallback"]


def answer_question(db: Session, question: str) -> tuple[dict, str]:
    canned = retrieve(question)
    llm = get_llm()
    if isinstance(llm, MockLLM):
        return canned, llm.name
    sources = []
    for c in canned["citations"]:
        doc = db.get(DocRow, c["docId"])
        sources.append(Source(c["label"], doc.data["summary"] if doc else c.get("note", "")))
    try:
        text = llm.answer(question, sources)
    except Exception:  # noqa: BLE001 - lỗi mạng hoặc khoá sai thì quay về trả lời mẫu
        return canned, "mock"
    return {**canned, "text": text}, llm.name
