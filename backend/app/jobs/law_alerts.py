"""F5: khi có văn bản mới hoặc thay đổi (legal_changes chưa xử lý), đối chiếu với hợp đồng đã lưu.

Cách đối chiếu: lĩnh vực văn bản khớp lĩnh vực hợp đồng, rồi so khớp embedding giữa từng điều khoản hợp đồng với các khoản
mới hoặc thay đổi. Kết quả chỉ là gợi ý, người dùng cần tự kiểm tra (ghi rõ trong thông báo).
"""

import logging
import math

from sqlalchemy.orm import Session

from app.core.clock import now_utc
from app.core.logging import log
from app.core.security import decrypt_json
from app.deps import effective_plan
from app.legal.embedder import embed
from app.models import ContractRow, LegalChange, LegalDocument, LegalUnit, User
from app.services import notify

logger = logging.getLogger("vnelaw.jobs.law_alerts")
THRESHOLD = 0.55
KIND_DOMAIN = {
    "thuê nhà": "thue-nha",
    "lao động": "lao-dong",
    "mua bán": "mua-ban",
    "dịch vụ": "dich-vu-truc-tuyen",
    "vay": "vay",
}


def contract_domains(c: dict) -> set[str]:
    k = (c.get("kind") or "").lower()
    out = {d for key, d in KIND_DOMAIN.items() if key in k}
    return out | {"dan-su"}


def _cos(a: list[float], b: list[float]) -> float:
    na, nb = math.sqrt(sum(x * x for x in a)), math.sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / (na * nb) if na and nb else 0.0


def run_law_alerts(db: Session, max_units: int = 400) -> int:
    changes = db.query(LegalChange).filter(LegalChange.processed_at.is_(None)).all()
    if not changes:
        return 0
    created = 0
    users = [u for u in db.query(User) if effective_plan(u) in ("premium", "business")]
    for ch in changes:
        doc = db.get(LegalDocument, ch.doc_id)
        if doc is None:
            ch.processed_at = now_utc()
            continue
        q = db.query(LegalUnit).filter(LegalUnit.doc_id == doc.id)
        if ch.unit_ids:
            q = q.filter(LegalUnit.id.in_(ch.unit_ids))
        units = [u for u in q.limit(max_units) if u.embedding is not None]
        for user in users:
            for row in db.query(ContractRow).filter_by(user_id=user.id):
                c = decrypt_json(row.data_enc)
                if not (set(doc.domains or []) & contract_domains(c)) or not c.get("clauses"):
                    continue
                cvecs = embed([f"{cl.get('title', '')}: {cl.get('text', '')}" for cl in c["clauses"]])
                best = (0.0, None, None)
                for cl, cv in zip(c["clauses"], cvecs):
                    for u in units:
                        s = _cos(cv, u.embedding)
                        if s > best[0]:
                            best = (s, cl, u)
                score, cl, u = best
                if score < THRESHOLD or u is None:
                    continue
                level = "Cao" if score >= 0.75 else "Trung bình" if score >= 0.65 else "Thấp"
                art = u.article_title + (f", khoản {u.clause_no}" if u.clause_no else "")
                n = notify.create(
                    db,
                    user,
                    "law_alert",
                    f"{doc.title}: {'văn bản mới' if ch.kind == 'new' else 'có thay đổi'} có thể liên quan đến "
                    f"{cl.get('title', 'điều khoản')} trong {c.get('name', 'hợp đồng')}",
                    f"{art} có nội dung gần với \"{cl.get('title', '')}\" trong hợp đồng của bạn (mức liên quan {score:.2f}). "
                    "Đây là gợi ý tự động, bạn cần tự kiểm tra hoặc hỏi luật sư.",
                    dedupe_key=f"law:{ch.id}:{c['id']}",
                    link=f"/ai?tab=reader&contract={c['id']}&clause={cl.get('id', '')}",
                    data={
                        "docId": doc.id,
                        "unitId": u.id,
                        "contractId": c["id"],
                        "clauseId": cl.get("id"),
                        "clauseLabel": cl.get("title"),
                        "level": level,
                        "unitUrl": f"/van-ban/xem/{doc.id}#dieu-{u.article_no}",
                    },
                    relevance=round(score, 3),
                )
                created += n is not None
        ch.processed_at = now_utc()
        db.commit()
    log(logger, "law_alerts_done", created=created, changes=len(changes))
    return created
