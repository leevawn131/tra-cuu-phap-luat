from datetime import datetime, timezone


def now_utc() -> datetime:
    """Giờ UTC dạng naive (không kèm múi giờ), dùng thống nhất để lưu CSDL."""
    return datetime.now(timezone.utc).replace(tzinfo=None)
