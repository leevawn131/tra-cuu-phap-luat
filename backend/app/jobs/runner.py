"""Chạy tác vụ nền bằng tay hoặc đặt lịch (Task Scheduler / cron):
  python -m app.jobs.runner reminders     nhắc hạn hợp đồng (F4)
  python -m app.jobs.runner law-alerts    cảnh báo luật mới theo hợp đồng (F5)
  python -m app.jobs.runner all
Hoặc đặt JOBS_INTERVAL_MINUTES > 0 để API tự chạy định kỳ.
"""

import asyncio
import logging
import sys

from app.core.logging import log, setup_logging
from app.db.session import SessionLocal
from app.jobs.law_alerts import run_law_alerts
from app.jobs.reminders import run_reminders

logger = logging.getLogger("vnelaw.jobs")


def run_all() -> dict:
    with SessionLocal() as db:
        return {"reminders": run_reminders(db), "law_alerts": run_law_alerts(db)}


async def scheduler(minutes: int) -> None:
    while True:
        try:
            res = await asyncio.to_thread(run_all)
            log(logger, "jobs_tick", **res)
        except Exception:  # noqa: BLE001
            logger.exception("jobs_failed")
        await asyncio.sleep(minutes * 60)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    setup_logging()
    cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
    with SessionLocal() as db:
        if cmd == "reminders":
            print("Nhắc hạn đã tạo:", run_reminders(db))
        elif cmd == "law-alerts":
            print("Cảnh báo luật mới đã tạo:", run_law_alerts(db))
        else:
            print(run_all())
