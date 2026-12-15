"""F4: quét mốc sắp đến hạn của mọi hợp đồng theo cài đặt nhắc (mặc định trước 7 ngày và 1 ngày), tạo thông báo và gửi email."""

import logging
from datetime import date

from sqlalchemy.orm import Session

from app.core.logging import log
from app.core.security import decrypt_json
from app.deps import effective_plan
from app.models import ContractRow, User
from app.services import notify

logger = logging.getLogger("vnelaw.jobs.reminders")


def due_items(contract: dict, days: list[int], today: date) -> list[dict]:
    """Các mốc chưa xử lý còn đúng một trong các ngưỡng nhắc, đến hạn hôm nay hoặc quá hạn (tối đa 30 ngày)."""
    if contract.get("terminated"):
        return []
    horizon = max(days or [0])
    out = []
    for m in contract.get("milestones", []):
        if m.get("done") or m.get("kind") == "start":
            continue
        try:
            left = (date.fromisoformat(m["date"]) - today).days
        except (KeyError, ValueError):
            continue
        if -30 <= left <= horizon:
            level = "overdue" if left < 0 else "today" if left == 0 else "due"
            out.append(
                {
                    "contractId": contract["id"],
                    "contractName": contract.get("name", ""),
                    "milestone": m,
                    "daysLeft": left,
                    "level": level,
                }
            )
    return out


def run_reminders(db: Session, today: date | None = None) -> int:
    today = today or date.today()
    created = 0
    for user in db.query(User):
        if effective_plan(user) not in ("premium", "business"):
            continue
        days = (user.settings or {}).get("reminderDays", [7, 1])
        for row in db.query(ContractRow).filter_by(user_id=user.id):
            c = decrypt_json(row.data_enc)
            for it in due_items(c, days, today):
                left, m = it["daysLeft"], it["milestone"]
                # Chỉ tạo thông báo đúng ngày chạm ngưỡng (7, 1...), ngày đến hạn và ngày đầu quá hạn
                if left not in days and left not in (0, -1):
                    continue
                when = "hôm nay" if left == 0 else (f"quá hạn {-left} ngày" if left < 0 else f"còn {left} ngày")
                n = notify.create(
                    db,
                    user,
                    "reminder",
                    f"{m['label']} ({when})",
                    f"Hợp đồng \"{c.get('name', '')}\": {m['label']} vào ngày {m['date']} ({when}).",
                    dedupe_key=f"rem:{c['id']}:{m['id']}:{m['date']}:{left}",
                    link=f"/hop-dong-cua-toi/{c['id']}",
                    data={"contractId": c["id"], "milestoneId": m["id"], "daysLeft": left},
                )
                created += n is not None
    log(logger, "reminders_done", created=created)
    return created
