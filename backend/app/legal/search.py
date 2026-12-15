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


# Từ đời thường -> thuật ngữ trong văn bản luật (không dấu). Chỉ thêm từ vào câu hỏi để tìm, không đổi câu hỏi gửi AI.
EXPAND: list[tuple[str, str]] = [
    (r"nghi phep", "nghi hang nam"),
    (r"phep nam", "nghi hang nam"),
    (r"nghi viec|thoi viec|xin nghi|bo viec", "don phuong cham dut hop dong lao dong bao truoc"),
    (r"duoi viec|cho nghi viec|sa thai|bi cho thoi", "sa thai don phuong cham dut hop dong lao dong nguoi su dung lao dong"),
    (r"tro cap thoi viec|tien thoi viec", "tro cap thoi viec"),
    (r"loai hop dong|may loai|hinh thuc hop dong", "loai hop dong xac dinh thoi han khong xac dinh thoi han hinh thuc"),
    (r"lam them|tang ca|ngoai gio", "lam them gio"),
    (r"luong toi thieu", "muc luong toi thieu"),
    (r"bau|mang thai|sinh con|thai san", "lao dong nu mang thai nghi thai san"),
    (r"tien coc|coc", "dat coc"),
    (r"tre tien|cham tra|no tien|vay tien", "nghia vu tra no lai suat cham tra"),
    (r"lai suat|lai vay", "lai suat vay tai san"),
    (r"thue nha|cho thue nha|tien nha", "thue nha o hop dong thue"),
    (r"mua nha|mua can ho", "mua ban nha o"),
    (r"boi thuong|den bu", "boi thuong thiet hai"),
    (r"thoi hieu|het han khoi kien", "thoi hieu khoi kien"),
    (r"di chuc|thua ke", "thua ke di chuc"),
    (r"mua hang online|mua hang truc tuyen|hang loi|tra hang|doi tra", "nguoi tieu dung giao dich tu xa hang hoa khuyet tat"),
    (r"lo thong tin|du lieu ca nhan|lo du lieu", "du lieu ca nhan bao ve"),
]


def expand(q: str) -> str:
    """Thêm thuật ngữ luật tương ứng với cách nói đời thường để truy xuất trúng điều luật."""
    n = norm(q)
    extra = [t for pat, t in EXPAND if re.search(rf"\b(?:{pat})\b", n)]
    return f"{q} {' '.join(extra)}" if extra else q


COMMON_RATIO = 0.45
SIM_WEIGHT = 0.5
_DF: dict[str, int] = {}
_DF_TOTAL = 0


def _common_words(db: Session) -> set[str]:
    """Từ xuất hiện ở hơn 45% số khoản (ví dụ "luat", "dieu", "hop", tên bộ luật) gần như không giúp phân biệt, bỏ khỏi truy vấn từ khoá."""
    global _DF_TOTAL
    if not _DF:
        _DF_TOTAL = db.execute(text("SELECT count(*) FROM legal_units")).scalar() or 0
        for w, n in db.execute(text("SELECT word, ndoc FROM ts_stat('SELECT search_tsv FROM legal_units')")).all():
            _DF[w] = n
    return {w for w, n in _DF.items() if _DF_TOTAL and n > COMMON_RATIO * _DF_TOTAL}


def reset_stats() -> None:
    """Gọi sau khi nạp lại văn bản."""
    _DF.clear()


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


def _tsqueries(q: str, common: set[str] = frozenset()) -> tuple[str, str]:
    """(truy vấn cụm hai từ liền nhau, truy vấn từng từ). Cụm từ như "dat coc" quan trọng hơn từ đơn.

    Bỏ cụm mà cả hai từ đều quá phổ biến, và bỏ từ đơn quá phổ biến.
    """
    t = tokens(q)
    phrase = " | ".join(dict.fromkeys(f"({a} <-> {b})" for a, b in zip(t, t[1:]) if not (a in common and b in common)))
    single = " | ".join(dict.fromkeys(w for w in t if w not in common))
    return phrase, single


def search(db: Session, q: str, k: int = 8, doc_ids: list[str] | None = None, qvec: list[float] | None = None) -> list[Hit]:
    original, q = q, expand(q)  # vector dùng câu gốc (giữ đúng ngưỡng tương đồng), từ khoá dùng câu đã mở rộng
    if db.bind.dialect.name != "postgresql":
        return _search_python(db, q, k, doc_ids)
    flt = "AND doc_id = ANY(:docs)" if doc_ids else ""
    params: dict = {"docs": doc_ids or []}
    vec_rank: dict[str, tuple[int, float]] = {}
    if qvec is None:
        from app.legal.embedder import embed_one

        try:
            qvec = embed_one(original)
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
    common = _common_words(db)
    phrase, single = _tsqueries(q, common)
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
    # Ứng viên chỉ đến từ từ khoá: tính độ tương đồng vector thật (nếu không sẽ bị coi là 0 và tụt hạng oan).
    sims = {uid: s for uid, (_, s) in vec_rank.items()}
    missing = [i for i in kw_rank if i not in sims]
    if qvec is not None and missing:
        for r in db.execute(
            text(
                "SELECT id, 1 - (embedding <=> CAST(:v AS vector)) AS sim FROM legal_units WHERE id = ANY(:ids) AND embedding IS NOT NULL"
            ),
            {"v": str(qvec), "ids": missing},
        ).all():
            sims[r.id] = float(r.sim)
    units = {u.id: u for u in db.query(LegalUnit).filter(LegalUnit.id.in_(ids))}
    docs = {d.id: d for d in db.query(LegalDocument).filter(LegalDocument.id.in_({u.doc_id for u in units.values()}))}
    qt = set(tokens(q)) - common
    bigrams = [b for b in _bigrams(q) if not set(b.split()) <= common]
    hits = []
    for uid, u in units.items():
        vr = vec_rank.get(uid)
        kr = kw_rank.get(uid)
        kw_weight = 1.5 if uid in phrase_ids else 1.0
        rrf = (1 / (60 + vr[0]) if vr else 0) + (kw_weight / (60 + kr) if kr is not None else 0)
        title_n = " ".join(tokens(u.article_title))
        title_overlap = len(qt & set(title_n.split())) / max(1, len(qt))
        phrase_in_title = any(bg in title_n for bg in bigrams)
        sim = sims.get(uid, 0.0)
        score = rrf * 100 + sim * SIM_WEIGHT + title_overlap * 0.4 + (1.5 if phrase_in_title else 0)
        hits.append(Hit(u, docs[u.doc_id], score, sim, kr))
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
