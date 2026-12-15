"""Giới hạn tốc độ đơn giản trong bộ nhớ (một tiến trình). Khi chạy nhiều tiến trình cần chuyển sang Redis."""

import time
from collections import defaultdict, deque
from threading import Lock

from app.core.errors import AppError

_hits: dict[str, deque] = defaultdict(deque)
_lock = Lock()


def check(key: str, limit: int, window_seconds: int, message: str = "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.") -> None:
    now = time.monotonic()
    with _lock:
        q = _hits[key]
        while q and now - q[0] > window_seconds:
            q.popleft()
        if len(q) >= limit:
            raise AppError(429, "rate_limited", message)
        q.append(now)


def reset() -> None:
    with _lock:
        _hits.clear()
