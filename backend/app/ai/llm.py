"""Lớp gọi LLM tách riêng. Thêm nhà cung cấp mới chỉ cần viết một adapter có hàm complete_json.

Groq dùng API tương thích OpenAI. Có thử lại khi gặp 429 hoặc lỗi mạng (lùi dần, tôn trọng Retry-After),
timeout rõ ràng, và ghi số token vào log (không ghi nội dung).
"""

import json
import logging
import random
import time
from dataclasses import dataclass
from typing import Protocol

import httpx

from app.core.config import get_settings
from app.core.logging import log

logger = logging.getLogger("vnelaw.llm")


class LLMUnavailable(Exception):
    """LLM tạm thời không dùng được (quá tải, hết hạn mức, lỗi mạng): giao diện chuyển sang chế độ dự phòng."""

    def __init__(self, message: str, overloaded: bool = False):
        super().__init__(message)
        self.overloaded = overloaded


@dataclass
class LLMResult:
    data: dict
    model: str
    prompt_tokens: int
    completion_tokens: int


class LLMProvider(Protocol):
    name: str

    def complete_json(self, system: str, user: str, max_tokens: int = 1200, temperature: float = 0.1) -> LLMResult: ...


def _parse_json(content: str) -> dict:
    content = content.strip()
    if content.startswith("```"):
        content = content.strip("`").split("\n", 1)[-1]
    start, end = content.find("{"), content.rfind("}")
    if start < 0 or end < 0:
        raise ValueError("LLM không trả về JSON")
    return json.loads(content[start : end + 1])


class OpenAICompatibleProvider:
    """Adapter cho API dạng OpenAI chat/completions (Groq và các nhà cung cấp tương thích)."""

    def __init__(self, name: str, base_url: str, api_key: str, model: str, timeout: float, retries: int):
        self.name, self.base_url, self.api_key, self.model, self.timeout, self.retries = (
            name,
            base_url.rstrip("/"),
            api_key,
            model,
            timeout,
            retries,
        )

    def complete_json(self, system: str, user: str, max_tokens: int = 1200, temperature: float = 0.1) -> LLMResult:
        body = {
            "model": self.model,
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "temperature": temperature,
            "max_tokens": max_tokens,
            "response_format": {"type": "json_object"},
        }
        last_err = ""
        for attempt in range(self.retries + 1):
            try:
                r = httpx.post(
                    f"{self.base_url}/chat/completions",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                    json=body,
                    timeout=self.timeout,
                )
            except httpx.TransportError as exc:  # timeout, mất mạng, máy chủ ngắt kết nối
                last_err = type(exc).__name__
                self._sleep(attempt, None)
                continue
            if r.status_code == 429 or r.status_code >= 500:
                last_err = f"http_{r.status_code}"
                log(logger, "llm_retry", provider=self.name, status=r.status_code, attempt=attempt)
                if attempt < self.retries:
                    self._sleep(attempt, r.headers.get("retry-after"))
                    continue
                raise LLMUnavailable("Trợ lý AI đang quá tải, vui lòng thử lại sau ít phút.", overloaded=True)
            if r.status_code >= 400:
                log(logger, "llm_error", provider=self.name, status=r.status_code)
                raise LLMUnavailable("Không gọi được trợ lý AI (lỗi cấu hình hoặc yêu cầu không hợp lệ).")
            j = r.json()
            usage = j.get("usage", {})
            log(
                logger,
                "llm_usage",
                provider=self.name,
                model=self.model,
                prompt_tokens=usage.get("prompt_tokens"),
                completion_tokens=usage.get("completion_tokens"),
            )
            try:
                data = _parse_json(j["choices"][0]["message"]["content"] or "")
            except (ValueError, KeyError, json.JSONDecodeError) as exc:
                last_err = "bad_json"
                if attempt < self.retries:
                    continue
                raise LLMUnavailable("Trợ lý AI trả về dữ liệu không hợp lệ.") from exc
            return LLMResult(data, self.model, usage.get("prompt_tokens", 0), usage.get("completion_tokens", 0))
        raise LLMUnavailable(f"Không kết nối được trợ lý AI ({last_err}).", overloaded=True)

    @staticmethod
    def _sleep(attempt: int, retry_after: str | None) -> None:
        try:
            wait = float(retry_after) if retry_after else 0
        except ValueError:
            wait = 0
        time.sleep(min(30, max(wait, 2**attempt + random.random())))


class MockProvider:
    """Không gọi mạng. Dùng khi DEMO_MODE=1, LLM_PROVIDER=mock hoặc thiếu khoá API."""

    name = "mock"

    def complete_json(self, system: str, user: str, max_tokens: int = 1200, temperature: float = 0.1) -> LLMResult:
        raise LLMUnavailable("Chế độ không dùng LLM")


def get_llm() -> LLMProvider:
    s = get_settings()
    if s.llm_enabled:
        return OpenAICompatibleProvider("groq", s.GROQ_BASE_URL, s.GROQ_API_KEY, s.GROQ_MODEL, s.LLM_TIMEOUT_SECONDS, s.LLM_MAX_RETRIES)
    return MockProvider()
