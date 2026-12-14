"""Lớp gọi LLM tách riêng. Không có khoá API thì dùng MockLLM (trả lời mẫu).

Để bật LLM thật chỉ cần thêm OPENAI_API_KEY hoặc ANTHROPIC_API_KEY vào file .env.
"""

from dataclasses import dataclass
from typing import Protocol

import httpx

from app.core.config import get_settings

SYSTEM_PROMPT = (
    "Bạn là trợ lý pháp lý của VNeLaw. Chỉ trả lời dựa trên các nguồn được cung cấp, "
    "bằng tiếng Việt dễ hiểu cho người không học luật. Nếu nguồn không đủ, hãy nói rõ "
    "và gợi ý hỏi luật sư. Không bịa điều luật hay số hiệu văn bản."
)


@dataclass
class Source:
    label: str
    summary: str


class LLMClient(Protocol):
    name: str

    def answer(self, question: str, sources: list[Source]) -> str: ...


def _prompt(question: str, sources: list[Source]) -> str:
    lines = "\n".join(f"- {s.label}: {s.summary}" for s in sources)
    return f"Nguồn:\n{lines}\n\nCâu hỏi: {question}"


class MockLLM:
    name = "mock"

    def answer(self, question: str, sources: list[Source]) -> str:
        raise NotImplementedError("MockLLM dùng câu trả lời mẫu có sẵn")


class OpenAILLM:
    name = "openai"

    def answer(self, question: str, sources: list[Source]) -> str:
        s = get_settings()
        resp = httpx.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {s.OPENAI_API_KEY}"},
            json={
                "model": s.OPENAI_MODEL,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": _prompt(question, sources)},
                ],
            },
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]


class AnthropicLLM:
    name = "anthropic"

    def answer(self, question: str, sources: list[Source]) -> str:
        s = get_settings()
        resp = httpx.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": s.ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
            },
            json={
                "model": s.ANTHROPIC_MODEL,
                "max_tokens": 800,
                "system": SYSTEM_PROMPT,
                "messages": [{"role": "user", "content": _prompt(question, sources)}],
            },
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()["content"][0]["text"]


def get_llm() -> LLMClient:
    s = get_settings()
    if s.ANTHROPIC_API_KEY:
        return AnthropicLLM()
    if s.OPENAI_API_KEY:
        return OpenAILLM()
    return MockLLM()
