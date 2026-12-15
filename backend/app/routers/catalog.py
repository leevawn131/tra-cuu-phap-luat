"""Dữ liệu tra cứu công khai: tin tức, văn bản, hợp đồng mẫu, luật sư, từ điển."""

import json
import re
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
from app.models import DocRow, LawyerProfileRow, LawyerRow, LegalDocument, LegalUnit, NewsRow, TemplateRow, User
from app.legal.search import tokens
from app.legal.sources import load_sources
from app.schemas import LawyerProfileIn, PromoIn

router = APIRouter(tags=["Tra cứu"])
SEED = Path(__file__).resolve().parent.parent / "seed_data"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def hit(text: str, q: str | None) -> bool:
    return not q or norm(q.strip()) in norm(text)


def _fold(s: str, accents: bool) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return s if accents else norm(s)


def match_level(text: str, q: str | None) -> int:
    """2: khớp nguyên cụm; 1: chứa đủ mọi từ khoá quan trọng (bỏ từ chung như luật, văn bản); 0: không khớp.

    So theo nguyên từ. Gõ có dấu thì giữ dấu khi so (tránh "sổ đỏ" khớp nhầm "số", "do");
    gõ không dấu thì so không dấu.
    """
    if not q or not q.strip():
        return 2
    accents = norm(q) != unicodedata.normalize("NFC", q).lower()
    t, qq = _fold(text, accents), _fold(q.strip(), accents)
    word = lambda w: re.search(rf"(?<!\w){re.escape(w)}(?!\w)", t) is not None  # noqa: E731
    if word(qq):
        return 2
    keep = {norm(w) for w in tokens(q)}
    toks = [w for w in re.findall(r"\w+", qq) if norm(w) in keep]
    return 1 if toks and all(word(w) for w in toks) else 0


def hit_all(text: str, q: str | None) -> bool:
    return match_level(text, q) > 0


@router.get("/news")
def list_news(category: str | None = None, q: str | None = None, db: Session = Depends(get_db)):
    rows = db.query(NewsRow).order_by(NewsRow.date.desc(), NewsRow.id.desc()).all()
    return [r.data for r in rows if (not category or r.category == category) and hit(r.data["title"] + r.data["summary"], q)]


@router.get("/news/{news_id}")
def get_news(news_id: int, db: Session = Depends(get_db)):
    row = db.get(NewsRow, news_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài viết")
    return row.data


_KW: dict[str, str] | None = None


def _keywords(doc_id: str) -> str:
    """Từ khoá đời thường khai báo trong data/sources.yaml (đọc một lần)."""
    global _KW
    if _KW is None:
        try:
            _KW = {s.id: " ".join(s.keywords) for s in load_sources()}
        except Exception:  # noqa: BLE001 - thiếu tệp cấu hình thì chỉ tìm theo tiêu đề
            _KW = {}
    return _KW.get(doc_id, "")


def _real_doc(d: LegalDocument, outline: list[str]) -> dict:
    return {
        "id": d.id,
        "title": d.title,
        "kind": d.kind,
        "number": d.number or "chưa rõ",
        "issuer": d.issuer or "",
        "year": d.issued_date.year if d.issued_date else (d.effective_date.year if d.effective_date else 0),
        "effectiveDate": d.effective_date.isoformat() if d.effective_date else "",
        "status": d.status,
        "field": d.field,
        "summary": d.summary,
        "outline": outline,
        "isNew": bool(d.effective_date and (date.today() - d.effective_date).days <= 365),
        "sample": False,
        "sourceName": d.source_name,
        "sourceUrl": d.source_url,
        "note": "Nội dung lấy từ bản công bố công khai, có thể chưa hợp nhất các lần sửa đổi. Hãy đối chiếu bản chính thức khi sử dụng.",
    }


def _chapters(db: Session, doc_id: str) -> list[str]:
    seen: list[str] = []
    for (ch,) in db.query(LegalUnit.chapter).filter_by(doc_id=doc_id).order_by(LegalUnit.ordinal):
        if ch and ch not in seen:
            seen.append(ch)
    return seen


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
    """Văn bản thật đã nạp (sample=false) và văn bản minh hoạ cho lĩnh vực chưa có dữ liệu thật (sample=true)."""
    real = [_real_doc(d, _chapters(db, d.id)) for d in db.query(LegalDocument)]
    real_numbers = {d["number"] for d in real}
    demo = [r.data for r in db.query(DocRow) if r.data.get("number") not in real_numbers]
    out = []
    for d in real + demo:
        if kind and d["kind"] not in kind:
            continue
        if field and d["field"] != field:
            continue
        if year and d["year"] != year:
            continue
        if status and d["status"] != status:
            continue
        if only_new and not d.get("isNew"):
            continue
        level = match_level(" ".join([d["title"], d["number"], d["field"], d["summary"], _keywords(d["id"])]), q)
        if not level:
            continue
        out.append((level, d))
    # Có văn bản khớp nguyên cụm thì bỏ các văn bản chỉ khớp lẻ từng từ (tránh nhiễu, vd. "bản quyền" khớp "quyền").
    best = max((lv for lv, _ in out), default=0)
    out = [d for lv, d in out if lv == best]
    # Văn bản thật trước dữ liệu minh hoạ; có từ khoá thì văn bản khớp ở tiêu đề lên trước; sau đó mới đến ngày hiệu lực.
    in_title = (lambda d: 0 if norm(q.strip()) in norm(d["title"]) else 1) if q else (lambda d: 0)
    return sorted(out, key=lambda d: (d["sample"], in_title(d), -int((d["effectiveDate"] or "0").replace("-", ""))))


@router.get("/documents/{doc_id}")
def get_document(doc_id: str, db: Session = Depends(get_db)):
    d = db.get(LegalDocument, doc_id)
    if d is None:
        row = db.get(DocRow, doc_id)
        if row is None:
            raise HTTPException(404, "Không tìm thấy văn bản")
        return row.data
    arts: list[dict] = []
    for u in db.query(LegalUnit).filter_by(doc_id=doc_id).order_by(LegalUnit.ordinal):
        if not arts or arts[-1]["no"] != u.article_no:
            arts.append({"no": u.article_no, "title": u.article_title, "chapter": u.chapter, "section": u.section, "units": []})
        arts[-1]["units"].append({"id": u.id, "clauseNo": u.clause_no, "text": u.text})
    return {**_real_doc(d, [a for a in dict.fromkeys(a["chapter"] for a in arts) if a]), "articles": arts}


@router.get("/legal/units/{unit_id}")
def get_unit(unit_id: str, db: Session = Depends(get_db)):
    u = db.get(LegalUnit, unit_id)
    if u is None:
        raise HTTPException(404, "Không tìm thấy điều khoản")
    d = db.get(LegalDocument, u.doc_id)
    return {
        "id": u.id,
        "docId": u.doc_id,
        "docTitle": d.title,
        "articleTitle": u.article_title,
        "clauseNo": u.clause_no,
        "text": u.text,
        "url": f"/van-ban/xem/{u.doc_id}#dieu-{u.article_no}",
        "sourceUrl": d.source_url,
    }


@router.get("/templates")
def list_templates(q: str | None = None, kind: str | None = None, db: Session = Depends(get_db)):
    rows = db.query(TemplateRow).all()
    return [r.data for r in rows if (not kind or r.kind == kind) and hit(" ".join([r.data["name"], r.data["desc"], r.data["kind"]]), q)]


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
