"""Nạp dữ liệu mẫu vào CSDL. Chạy: python -m app.seed (an toàn khi chạy lại)."""

import json
import sys
from datetime import date, timedelta
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.clock import now_utc
from app.core.security import encrypt_json, hash_password
from app.db.session import Base, SessionLocal, engine
from app.models import ContractRow, DocRow, LawyerRow, NewsRow, TemplateRow, User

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
    """Tạo các hợp đồng mẫu (mã hoá) cho tài khoản demo. Chạy lại an toàn. Không tạo cảnh báo luật mới giả."""
    raw = _load("contracts")
    delta = (date.today() - date.fromisoformat(raw["baseDate"])).days
    for c in raw["contracts"]:
        c = json.loads(json.dumps(c))
        cid = f"{c['id']}-u{user_id}"
        c["id"] = cid
        for k in ("startDate", "endDate"):
            c[k] = _shift(c[k], delta)
        for m in c["milestones"]:
            m["date"] = _shift(m["date"], delta)
        row = db.get(ContractRow, cid)
        if row is None:
            db.add(ContractRow(id=cid, user_id=user_id, data_enc=encrypt_json(c)))
    db.commit()


# Tài khoản demo để thử các gói. Mật khẩu chung 12345678.
DEMO_PASSWORD = "12345678"
DEMO_ACCOUNTS = [
    {"username": "premium", "name": "Tài khoản Premium (demo)", "email": "premium@demo.vnelaw", "plan": "premium"},
    {
        "username": "doanhnghiep",
        "name": "Tài khoản Doanh nghiệp (demo)",
        "email": "doanhnghiep@demo.vnelaw",
        "plan": "business",
    },
]


def seed_demo_accounts(db: Session) -> list[str]:
    """Chỉ dùng cho môi trường dev. Tạo (hoặc cập nhật gói) hai tài khoản demo: premium và doanhnghiep, hạn dùng 1 năm."""
    made = []
    for a in DEMO_ACCOUNTS:
        user = db.query(User).filter_by(username=a["username"]).first()
        if user is None:
            user = User(
                username=a["username"],
                name=a["name"],
                email=a["email"],
                password_hash=hash_password(DEMO_PASSWORD),
                role="user",
                email_verified=True,
                tos_accepted_at=now_utc(),
                ai_consent_at=now_utc(),
            )
            db.add(user)
            db.commit()
            made.append(a["username"])
        user.plan = a["plan"]
        user.plan_expires = date.today() + timedelta(days=365)
        user.trial_used = True
        db.commit()
        seed_user_demo_data(db, user.id)
    return made


def main() -> None:
    import app.models  # noqa: F401

    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        print("Đã nạp dữ liệu mẫu:", seed_catalog(db))
        print(
            "Tài khoản demo (mật khẩu 12345678):",
            [a["username"] for a in DEMO_ACCOUNTS],
            "mới tạo:",
            seed_demo_accounts(db),
        )


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # in tiếng Việt được trên console Windows
    main()
