"""Tìm kiếm kết hợp: vector (pgvector, cosine) + toàn văn (PostgreSQL tsvector), gộp bằng RRF rồi xếp hạng lại."""

import re
import unicodedata
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.models import LegalDocument, LegalUnit

STOP = set(
    "la cua va co khong toi ban thi nhu the nao gi duoc cho voi trong mot nhung cac khi de neu ve hay hoac bi da se dang "
    "nay do day kia minh ai sao bao nhieu phai can muon lam the nao vay a oi nhe chu ma ra vao len xuong tu den o tai".split()
)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def tokens(q: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9]+", norm(q)) if t not in STOP and len(t) > 1]


@dataclass
class Hit:
    unit: LegalUnit
    doc: LegalDocument
    score: float
    vector_sim: float
    keyword_rank: int | None

    @property
    def label(self) -> str:
        k = f", khoản {self.unit.clause_no}" if self.unit.clause_no else ""
        art = self.unit.article_title.split(".")[0]
        return f"{self.doc.title}, {art}{k}"


def _bigrams(q: str) -> list[str]:
    t = tokens(q)
    return [f"{a} {b}" for a, b in zip(t, t[1:])]


def _tsqueries(q: str) -> tuple[str, str]:
    """(truy vấn cụm hai từ liền nhau, truy vấn từng từ). Cụm từ như "dat coc" quan trọng hơn từ đơn."""
    t = tokens(q)
    phrase = " | ".join(f"({a} <-> {b})" for a, b in zip(t, t[1:]))
    single = " | ".join(dict.fromkeys(t))
    return phrase, single


def search(db: Session, q: str, k: int = 8, doc_ids: list[str] | None = None, qvec: list[float] | None = None) -> list[Hit]:
    if db.bind.dialect.name != "postgresql":
        return _search_python(db, q, k, doc_ids)
    flt = "AND doc_id = ANY(:docs)" if doc_ids else ""
    params: dict = {"docs": doc_ids or []}
    vec_rank: dict[str, tuple[int, float]] = {}
    if qvec is None:
        from app.legal.embedder import embed_one

        try:
            qvec = embed_one(q)
        except Exception:  # noqa: BLE001 - thiếu mô hình thì chỉ dùng toàn văn
            qvec = None
    if qvec is not None:
        rows = db.execute(
            text(
                f"SELECT id, 1 - (embedding <=> CAST(:v AS vector)) AS sim FROM legal_units "
                f"WHERE embedding IS NOT NULL {flt} ORDER BY embedding <=> CAST(:v AS vector) LIMIT 40"
            ),
            {**params, "v": str(qvec)},
        ).all()
        vec_rank = {r.id: (i, float(r.sim)) for i, r in enumerate(rows)}
    kw_rank: dict[str, int] = {}
    phrase, single = _tsqueries(q)
    sql = (
        "SELECT id FROM legal_units, to_tsquery('simple', :q) query WHERE search_tsv @@ query "
        f"{flt} ORDER BY ts_rank_cd(search_tsv, query, 2) DESC LIMIT 40"
    )
    phrase_ids: set[str] = set()
    for tsq in (phrase, single):  # cụm từ trước, từ đơn bổ sung sau
        if not tsq:
            continue
        for r in db.execute(text(sql), {**params, "q": tsq}).all():
            kw_rank.setdefault(r.id, len(kw_rank))
            if tsq is phrase:
                phrase_ids.add(r.id)
    ids = set(vec_rank) | set(kw_rank)
    if not ids:
        return []
    units = {u.id: u for u in db.query(LegalUnit).filter(LegalUnit.id.in_(ids))}
    docs = {d.id: d for d in db.query(LegalDocument).filter(LegalDocument.id.in_({u.doc_id for u in units.values()}))}
    qt = set(tokens(q))
    bigrams = _bigrams(q)
    hits = []
    for uid, u in units.items():
        vr = vec_rank.get(uid)
        kr = kw_rank.get(uid)
        kw_weight = 1.5 if uid in phrase_ids else 1.0
        rrf = (1 / (60 + vr[0]) if vr else 0) + (kw_weight / (60 + kr) if kr is not None else 0)
        title_n = " ".join(tokens(u.article_title))
        title_overlap = len(qt & set(title_n.split())) / max(1, len(qt))
        phrase_in_title = any(bg in title_n for bg in bigrams)
        score = rrf * 100 + (vr[1] if vr else 0) * 0.5 + title_overlap * 0.4 + (1.5 if phrase_in_title else 0)
        hits.append(Hit(u, docs[u.doc_id], score, vr[1] if vr else 0.0, kr))
    hits.sort(key=lambda h: h.score, reverse=True)
    # Đa dạng hoá: tối đa 2 khoản của cùng một điều để nhường chỗ cho điều khác
    out, per_article = [], {}
    for h in hits:
        key = (h.unit.doc_id, h.unit.article_no)
        if per_article.get(key, 0) >= 2:
            continue
        per_article[key] = per_article.get(key, 0) + 1
        out.append(h)
    return out[:k]


def _search_python(db: Session, q: str, k: int, doc_ids: list[str] | None) -> list[Hit]:
    """Chế độ dự phòng (SQLite): chấm điểm theo từ khoá, không dùng vector."""
    qt = tokens(q)
    if not qt:
        return []
    query = db.query(LegalUnit)
    if doc_ids:
        query = query.filter(LegalUnit.doc_id.in_(doc_ids))
    docs = {d.id: d for d in db.query(LegalDocument)}
    scored = []
    for u in query:
        body = norm(f"{u.article_title} {u.text}")
        s = sum(body.count(t) for t in qt) + 3 * sum(t in norm(u.article_title) for t in qt)
        if s:
            scored.append(Hit(u, docs[u.doc_id], float(s), 0.0, None))
    scored.sort(key=lambda h: h.score, reverse=True)
    return scored[:k]
