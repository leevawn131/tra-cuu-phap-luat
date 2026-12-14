"""Nạp dữ liệu mẫu vào CSDL. Chạy: python -m app.seed (an toàn khi chạy lại)."""

import json
from datetime import date, timedelta
from pathlib import Path

from sqlalchemy.orm import Session

from app.db.session import Base, SessionLocal, engine
from app.models import AlertRow, ContractRow, DocRow, LawyerRow, NewsRow, TemplateRow

DIR = Path(__file__).resolve().parent / "seed_data"


def _load(name: str):
    return json.loads((DIR / f"{name}.json").read_text(encoding="utf-8"))


def seed_catalog(db: Session) -> dict[str, int]:
    """Nạp tin tức, văn bản, hợp đồng mẫu, luật sư (dữ liệu minh hoạ). Bỏ qua nếu đã có."""
    counts: dict[str, int] = {}
    if db.query(NewsRow).count() == 0:
        for n in _load("news"):
            db.add(NewsRow(id=n["id"], category=n["category"], date=n["date"], data=n))
    if db.query(DocRow).count() == 0:
        for d in _load("documents"):
            db.add(
                DocRow(
                    id=d["id"],
                    kind=d["kind"],
                    field=d["field"],
                    year=d["year"],
                    status=d["status"],
                    is_new=bool(d.get("isNew")),
                    effective=d["effectiveDate"],
                    data=d,
                )
            )
    if db.query(TemplateRow).count() == 0:
        for t in _load("templates"):
            db.add(TemplateRow(id=t["id"], kind=t["kind"], data=t))
    if db.query(LawyerRow).count() == 0:
        for lw in _load("lawyers"):
            db.add(LawyerRow(id=lw["id"], data=lw))
    db.commit()
    for name, model in [
        ("news", NewsRow),
        ("documents", DocRow),
        ("templates", TemplateRow),
        ("lawyers", LawyerRow),
    ]:
        counts[name] = db.query(model).count()
    return counts


def _shift(iso: str, delta: int) -> str:
    return (date.fromisoformat(iso) + timedelta(days=delta)).isoformat()


def seed_user_demo_data(db: Session, user_id: int) -> None:
    """Tạo hợp đồng thuê nhà mẫu và thông báo luật mới (minh hoạ) cho người dùng mới."""
    raw = _load("contracts")
    delta = (date.today() - date.fromisoformat(raw["baseDate"])).days
    c = raw["contract"]
    c["id"] = f"hd-mau-{user_id}"
    for k in ("startDate", "endDate"):
        c[k] = _shift(c[k], delta)
    for m in c["milestones"]:
        m["date"] = _shift(m["date"], delta)
    db.merge(ContractRow(id=c["id"], user_id=user_id, data=c))
    for a in raw["alerts"]:
        a["contractId"] = c["id"]
        a["date"] = _shift(a["date"], delta)
        db.merge(
            AlertRow(
                id=f"{a['id']}-u{user_id}",
                user_id=user_id,
                data={**a, "id": f"{a['id']}-u{user_id}"},
            )
        )
    db.commit()


def main() -> None:
    import app.models  # noqa: F401

    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        print("Đã nạp dữ liệu mẫu:", seed_catalog(db))


if __name__ == "__main__":
    main()
