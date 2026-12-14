"""Dữ liệu tra cứu công khai: tin tức, văn bản, hợp đồng mẫu, luật sư, từ điển."""

import json
import unicodedata
from datetime import date
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core import plans
from app.core.clock import now_utc
from app.core.config import get_settings
from app.db.session import get_db
from app.deps import current_user
from app.models import DocRow, LawyerProfileRow, LawyerRow, NewsRow, TemplateRow, User
from app.schemas import LawyerProfileIn, PromoIn

router = APIRouter(tags=["Tra cứu"])
SEED = Path(__file__).resolve().parent.parent / "seed_data"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def hit(text: str, q: str | None) -> bool:
    return not q or norm(q.strip()) in norm(text)


@router.get("/news")
def list_news(category: str | None = None, q: str | None = None, db: Session = Depends(get_db)):
    rows = db.query(NewsRow).order_by(NewsRow.date.desc(), NewsRow.id.desc()).all()
    return [
        r.data for r in rows if (not category or r.category == category) and hit(r.data["title"] + r.data["summary"], q)
    ]


@router.get("/news/{news_id}")
def get_news(news_id: int, db: Session = Depends(get_db)):
    row = db.get(NewsRow, news_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài viết")
    return row.data


@router.get("/documents")
def list_documents(
    q: str | None = None,
    kind: list[str] = Query(default=[]),
    field: str | None = None,
    year: int | None = None,
    status: str | None = None,
    only_new: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(DocRow)
    if kind:
        query = query.filter(DocRow.kind.in_(kind))
    if field:
        query = query.filter(DocRow.field == field)
    if year:
        query = query.filter(DocRow.year == year)
    if status:
        query = query.filter(DocRow.status == status)
    if only_new:
        query = query.filter(DocRow.is_new.is_(True))
    rows = query.order_by(DocRow.effective.desc()).all()
    return [
        r.data
        for r in rows
        if hit(
            " ".join([r.data["title"], r.data["number"], r.data["field"], r.data["summary"]]),
            q,
        )
    ]


@router.get("/documents/{doc_id}")
def get_document(doc_id: str, db: Session = Depends(get_db)):
    row = db.get(DocRow, doc_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy văn bản")
    return row.data


@router.get("/templates")
def list_templates(q: str | None = None, kind: str | None = None, db: Session = Depends(get_db)):
    rows = db.query(TemplateRow).all()
    return [
        r.data
        for r in rows
        if (not kind or r.kind == kind) and hit(" ".join([r.data["name"], r.data["desc"], r.data["kind"]]), q)
    ]


@router.get("/templates/{template_id}")
def get_template(template_id: str, db: Session = Depends(get_db)):
    row = db.get(TemplateRow, template_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy mẫu hợp đồng")
    return row.data


@router.get("/dictionary")
def dictionary(q: str | None = None):
    items = json.loads((SEED / "dictionary.json").read_text(encoding="utf-8"))
    return [i for i in items if hit(i["term"] + i["meaning"], q)]


def _approved(row: LawyerProfileRow) -> bool:
    waited = (now_utc() - row.created_at).total_seconds()
    return waited >= get_settings().LAWYER_AUTO_APPROVE_SECONDS


def _profile_out(row: LawyerProfileRow) -> dict:
    d = dict(row.data)
    d["status"] = "Đã duyệt" if _approved(row) else "Chờ duyệt"
    return d


def _profile_as_lawyer(row: LawyerProfileRow) -> dict:
    d = row.data
    return {
        "id": f"ls-u{row.user_id}",
        "name": d["name"],
        "fields": [d["field"]],
        "area": d["area"],
        "years": int(d["years"] or 0),
        "rating": 0,
        "reviews": 0,
        "bio": d.get("bio") or "Hồ sơ do luật sư đăng ký.",
        "ad": bool(d.get("promo")),
        "sample": False,
    }


@router.get("/lawyers")
def list_lawyers(field: str | None = None, area: str | None = None, db: Session = Depends(get_db)):
    items = [r.data for r in db.query(LawyerRow).all()]
    items += [_profile_as_lawyer(p) for p in db.query(LawyerProfileRow).all() if _approved(p)]
    items = [i for i in items if (not field or field in i["fields"]) and (not area or i["area"] == area)]
    return sorted(items, key=lambda i: not i.get("ad"))


@router.get("/lawyers/profile/me")
def my_profile(user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(LawyerProfileRow, user.id)
    if row is None:
        raise HTTPException(404, "Bạn chưa đăng ký hồ sơ luật sư")
    return _profile_out(row)


@router.post("/lawyers/profile", status_code=201)
def create_profile(
    body: LawyerProfileIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Đăng ký hồ sơ luật sư (phí đăng ký 100.000 đ, thanh toán mô phỏng). Hồ sơ được duyệt tự động sau vài giây."""
    if user.role != "lawyer":
        raise HTTPException(403, "Chỉ tài khoản Luật sư mới đăng ký hồ sơ")
    if db.get(LawyerProfileRow, user.id):
        raise HTTPException(409, "Bạn đã có hồ sơ")
    row = LawyerProfileRow(
        user_id=user.id,
        data={**body.model_dump(), "fee": plans.LAWYER_REGISTRATION_PER_MONTH},
        created_at=now_utc(),
    )
    db.add(row)
    db.commit()
    return _profile_out(row)


@router.post("/lawyers/profile/promo")
def buy_promo(body: PromoIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Bật ưu tiên hiển thị (490.000 đ mỗi tháng, tính thêm). Thanh toán mô phỏng."""
    row = db.get(LawyerProfileRow, user.id)
    if row is None or body.package_id != "priority":
        raise HTTPException(404, "Không tìm thấy hồ sơ hoặc gói ưu tiên")
    if not _approved(row):
        raise HTTPException(409, "Hồ sơ cần được duyệt trước khi bật ưu tiên hiển thị")
    row.data = {
        **row.data,
        "promo": {
            "id": "priority",
            "since": date.today().isoformat(),
            "impressions": 0,
            "fee": plans.LAWYER_PRIORITY_PER_MONTH,
        },
    }
    db.commit()
    return _profile_out(row)


@router.get("/lawyers/{lawyer_id}")
def get_lawyer(lawyer_id: str, db: Session = Depends(get_db)):
    row = db.get(LawyerRow, lawyer_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy hồ sơ luật sư")
    return row.data
