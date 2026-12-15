"""Log có cấu trúc dạng JSON. Không bao giờ ghi nội dung hợp đồng, câu hỏi, mật khẩu hay khoá API."""

import json
import logging
import sys
import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

from app.core.config import get_settings

SENSITIVE = ("password", "token", "authorization", "api_key", "secret", "text", "content", "question")


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        data = {
            "ts": self.formatTime(record, "%Y-%m-%dT%H:%M:%S"),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
        }
        extra = getattr(record, "fields", None)
        if isinstance(extra, dict):
            data.update({k: ("***" if any(s in k.lower() for s in SENSITIVE) else v) for k, v in extra.items()})
        if record.exc_info:
            data["error"] = self.formatException(record.exc_info).splitlines()[-1]
        return json.dumps(data, ensure_ascii=False)


def setup_logging() -> None:
    root = logging.getLogger()
    if any(isinstance(h.formatter, JsonFormatter) for h in root.handlers):
        return
    h = logging.StreamHandler(sys.stdout)
    h.setFormatter(JsonFormatter())
    root.handlers = [h]
    root.setLevel(get_settings().LOG_LEVEL)
    for noisy in ("httpx", "httpcore", "uvicorn.access"):
        logging.getLogger(noisy).setLevel(logging.WARNING)


def log(logger: logging.Logger, msg: str, **fields) -> None:
    logger.info(msg, extra={"fields": fields})


class RequestLogMiddleware(BaseHTTPMiddleware):
    """Ghi phương thức, đường dẫn (không kèm query), mã trạng thái, thời gian xử lý, mã yêu cầu."""

    async def dispatch(self, request: Request, call_next):
        rid = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
        start = time.perf_counter()
        response = await call_next(request)
        log(
            logging.getLogger("vnelaw.http"),
            "request",
            method=request.method,
            path=request.url.path,
            status=response.status_code,
            ms=round((time.perf_counter() - start) * 1000),
            rid=rid,
        )
        response.headers["x-request-id"] = rid
        return response
