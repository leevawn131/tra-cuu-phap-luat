import re
from pathlib import Path

from app.core.plans import PLAN_LIMITS, PLAN_PRICES


def test_plans_match_frontend():
    ts = (Path(__file__).resolve().parents[2] / "frontend" / "src" / "config" / "plans.ts").read_text(encoding="utf-8")
    for pid in ("free", "premium", "business"):
        m = re.search(rf"{pid}: \{{[^}}]*priceMonth: (\d+), priceYear: (\d+), dailyQuestions: (\d+)", ts)
        assert m, pid
        assert (int(m[1]), int(m[2])) == (PLAN_PRICES[pid]["month"], PLAN_PRICES[pid]["year"])
        assert int(m[3]) == PLAN_LIMITS[pid]
