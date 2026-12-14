"""Trích xuất thông tin hợp đồng bằng LLM (JSON có kiểm tra schema, độ tin cậy từng trường), chia đoạn khi dài.

Không có LLM thì dùng quy tắc (chế độ dự phòng), đánh dấu mọi trường để người dùng kiểm tra.
"""

import re
from datetime import date, timedelta

from pydantic import BaseModel, Field, ValidationError

from app.ai.llm import LLMUnavailable, get_llm
from app.ai.rag import SYSTEM, sanitize

CHUNK = 7000
LOW = 0.7  # dưới ngưỡng này thì đánh dấu "Cần kiểm tra"


class FieldVal(BaseModel):
    value: str | None = None
    confidence: float = Field(0, ge=0, le=1)


class MilestoneOut(BaseModel):
    label: str
    date: str  # YYYY-MM-DD
    kind: str = "payment"
    confidence: float = Field(0.5, ge=0, le=1)


class ExtractOut(BaseModel):
    name: FieldVal = FieldVal()
    kind: FieldVal = FieldVal()
    parties: FieldVal = FieldVal()
    start_date: FieldVal = FieldVal()
    end_date: FieldVal = FieldVal()
    renew_note: FieldVal = FieldVal()
    milestones: list[MilestoneOut] = []
    key_clauses: list[str] = []


SCHEMA = (
    '{"name": {"value": "tên hợp đồng", "confidence": 0.0-1.0}, "kind": {"value": "Thuê nhà|Lao động|Mua bán|Dịch vụ|Vay tài sản|Khác", "confidence": 0-1}, '
    '"parties": {"value": "Bên A: ... | Bên B: ...", "confidence": 0-1}, "start_date": {"value": "YYYY-MM-DD hoặc null", "confidence": 0-1}, '
    '"end_date": {"value": "YYYY-MM-DD hoặc null", "confidence": 0-1}, "renew_note": {"value": "điều kiện gia hạn", "confidence": 0-1}, '
    '"milestones": [{"label": "Hạn đóng tiền / ngày đáo hạn / hạn thông báo gia hạn...", "date": "YYYY-MM-DD", "kind": "payment|renew|expire", "confidence": 0-1}], '
    '"key_clauses": ["tối đa 6 điều khoản quan trọng, viết ngắn"]}'
)


def _valid_date(s: str | None) -> str | None:
    if not s or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", s):
        return None
    try:
        date.fromisoformat(s)
        return s
    except ValueError:
        return None


def _merge(parts: list[ExtractOut]) -> ExtractOut:
    out = ExtractOut()
    for f in ("name", "kind", "parties", "start_date", "end_date", "renew_note"):
        best = max((getattr(p, f) for p in parts), key=lambda v: (v.value is not None, v.confidence), default=FieldVal())
        setattr(out, f, best)
    seen = set()
    for p in parts:
        for m in p.milestones:
            if _valid_date(m.date) and (m.label, m.date) not in seen:
                seen.add((m.label, m.date))
                out.milestones.append(m)
        out.key_clauses += [k for k in p.key_clauses if k not in out.key_clauses]
    out.key_clauses = out.key_clauses[:6]
    return out


def split_clauses(text: str) -> list[dict]:
    """Tách nội dung hợp đồng thành các điều (dòng bắt đầu bằng 'Điều N') để dùng cho bôi đen hỏi."""
    clauses, cur = [], None
    for line in [ln.strip() for ln in text.splitlines() if ln.strip()]:
        if re.match(r"^Điều\s+\d+", line, re.I):
            cur = {"id": f"d{len(clauses) + 1}", "title": line[:120], "text": "", "tags": []}
            clauses.append(cur)
        elif cur:
            cur["text"] = f"{cur['text']} {line}".strip()
    if not clauses and text.strip():
        paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()][:40]
        clauses = [{"id": f"p{i + 1}", "title": f"Đoạn {i + 1}", "text": p, "tags": []} for i, p in enumerate(paras)]
    return clauses


def extract_contract(text: str, file_name: str = "Hợp đồng") -> dict:
    body = text.strip()
    try:
        llm = get_llm()
        parts = []
        for i in range(0, min(len(body), CHUNK * 4), CHUNK):
            res = llm.complete_json(
                SYSTEM
                + "\nNhiệm vụ: trích xuất thông tin từ hợp đồng. Chỉ lấy thông tin có trong văn bản; không có thì để null và confidence 0.",
                f"<du_lieu_nguoi_dung loai='hop_dong' phan='{i // CHUNK + 1}'>"
                f"{sanitize(body[i:i + CHUNK], CHUNK)}</du_lieu_nguoi_dung>\n\nTrả về JSON đúng mẫu: {SCHEMA}",
                max_tokens=1200,
            )
            try:
                parts.append(ExtractOut.model_validate(res.data))
            except ValidationError:
                continue
        if not parts:
            raise LLMUnavailable("Không trích xuất được")
        ex, source = _merge(parts), "llm"
    except LLMUnavailable:
        ex, source = rule_extract(body), "rules"

    today = date.today().isoformat()
    start = _valid_date(ex.start_date.value) or today
    end = _valid_date(ex.end_date.value) or (date.fromisoformat(start) + timedelta(days=365)).isoformat()
    uncertain = [
        k
        for k, f in (("name", ex.name), ("parties", ex.parties), ("startDate", ex.start_date), ("endDate", ex.end_date))
        if f.value is None or f.confidence < LOW
    ]
    milestones = [{"id": "m1", "label": "Ngày bắt đầu", "date": start, "kind": "start"}]
    for i, m in enumerate(ex.milestones, 2):
        milestones.append(
            {
                "id": f"m{i}",
                "label": m.label[:120],
                "date": m.date,
                "kind": m.kind if m.kind in ("payment", "renew", "expire") else "payment",
            }
        )
    if not any(m["kind"] == "expire" for m in milestones):
        milestones.append({"id": f"m{len(milestones) + 1}", "label": "Ngày hết hạn", "date": end, "kind": "expire"})
    return {
        "name": (ex.name.value or file_name.rsplit(".", 1)[0])[:200],
        "kind": ex.kind.value or "Khác",
        "parties": ex.parties.value or "Bên A: [chưa rõ] | Bên B: [chưa rõ]",
        "startDate": start,
        "endDate": end,
        "renewNote": ex.renew_note.value or "",
        "keyClauses": ex.key_clauses or [],
        "milestones": milestones,
        "clauses": split_clauses(body),
        "uncertain": uncertain,
        "confidence": {
            "name": ex.name.confidence,
            "parties": ex.parties.confidence,
            "startDate": ex.start_date.confidence,
            "endDate": ex.end_date.confidence,
        },
        "source": source,
    }


def rule_extract(text: str) -> ExtractOut:
    """Dự phòng không dùng LLM: đọc ngày dạng dd/mm/yyyy, các bên, kỳ thanh toán. Mọi trường đều có độ tin cậy thấp."""
    dates = []
    for m in re.finditer(r"\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b", text):
        iso = f"{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}"
        if _valid_date(iso):
            dates.append(iso)
    a = re.search(r"Bên A[^:\n]*[:-]\s*([^\n|]+)", text, re.I)
    b = re.search(r"Bên B[^:\n]*[:-]\s*([^\n|]+)", text, re.I)
    first = next((ln.strip() for ln in text.splitlines() if ln.strip()), "")
    out = ExtractOut(
        name=FieldVal(value=first[:120] or None, confidence=0.3),
        parties=FieldVal(
            value=f"Bên A: {a.group(1).strip() if a else '[chưa rõ]'} | Bên B: {b.group(1).strip() if b else '[chưa rõ]'}",
            confidence=0.4 if a and b else 0.1,
        ),
        start_date=FieldVal(value=dates[0] if dates else None, confidence=0.4 if dates else 0),
        end_date=FieldVal(value=dates[-1] if len(dates) > 1 else None, confidence=0.4 if len(dates) > 1 else 0),
        renew_note=FieldVal(value="Có điều khoản gia hạn" if re.search("gia hạn", text, re.I) else None, confidence=0.3),
    )
    out.key_clauses = [ln.strip()[:100] for ln in text.splitlines() if re.search(r"(chấm dứt|gia hạn|đặt cọc|phạt|bồi thường)", ln, re.I)][
        :5
    ]
    return out
