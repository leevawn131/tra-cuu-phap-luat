"""Dữ liệu riêng của người dùng: hợp đồng (mã hoá), tải và trích xuất hợp đồng, thông báo, nhắc hạn, lịch tư vấn.

Mọi truy vấn đều lọc theo user_id của người đang đăng nhập (có test phân quyền).
"""

from datetime import date

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.contracts.extractor import extract_contract
from app.core.clock import now_utc
from app.core.errors import AppError
from app.core.ratelimit import check as rate_check
from app.core.security import decrypt_json, encrypt_json
from app.db.session import get_db
from app.deps import consented_user, current_user, premium_user
from app.files.extract_text import extract_text
from app.models import ConsultRow, ContractRow, Notification, User
from app.schemas import ConsultIn, ContractIn, ContractPatch, MessageIn, TextIn

router = APIRouter(tags=["Của tôi"])


def _own(db: Session, contract_id: str, user: User) -> ContractRow:
    row = db.get(ContractRow, contract_id)
    if row is None or row.user_id != user.id:
        raise AppError(404, "not_found", "Không tìm thấy hợp đồng")
    return row


@router.get("/contracts")
def list_contracts(user: User = Depends(premium_user), db: Session = Depends(get_db)):
    rows = db.query(ContractRow).filter_by(user_id=user.id).order_by(ContractRow.created_at).all()
    return [decrypt_json(r.data_enc) for r in rows]


@router.post("/contracts", status_code=201)
def add_contract(body: ContractIn, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    existing = db.get(ContractRow, body.id)
    if existing and existing.user_id != user.id:
        raise AppError(409, "id_taken", "Mã hợp đồng đã tồn tại")
    data = {**body.data, "id": body.id, "name": body.name}
    if existing:
        existing.data_enc, existing.updated_at = encrypt_json(data), now_utc()
    else:
        db.add(ContractRow(id=body.id, user_id=user.id, data_enc=encrypt_json(data)))
    db.commit()
    return data


@router.get("/contracts/{contract_id}")
def get_contract(contract_id: str, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    return decrypt_json(_own(db, contract_id, user).data_enc)


@router.patch("/contracts/{contract_id}")
def update_contract(contract_id: str, body: ContractPatch, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    row = _own(db, contract_id, user)
    data = {**decrypt_json(row.data_enc), **{k: v for k, v in body.data.items() if k != "id"}}
    row.data_enc, row.updated_at = encrypt_json(data), now_utc()
    db.commit()
    return data


@router.delete("/contracts/{contract_id}", status_code=204)
def delete_contract(contract_id: str, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    db.delete(_own(db, contract_id, user))
    db.commit()


@router.post("/contracts/upload")
async def upload_contract(file: UploadFile = File(...), user: User = Depends(consented_user), db: Session = Depends(get_db)):
    """Trích văn bản từ tệp (PDF, DOCX, ảnh qua OCR, TXT). Cần gói Premium và đã đồng ý xử lý bằng AI."""
    from app.deps import effective_plan

    if effective_plan(user) not in ("premium", "business"):
        raise AppError(403, "premium_required", "Tải tệp hợp đồng là tính năng Premium")
    rate_check(f"upload:{user.id}", 10, 3600)
    data = await file.read()
    ex = extract_text(file.filename or "hop-dong", data)
    if len(ex.text.strip()) < 20:
        raise AppError(422, "no_text", "Không đọc được chữ trong tệp. Hãy thử ảnh rõ hơn hoặc dán nội dung.")
    return {
        "fileName": file.filename,
        "text": ex.text[:60000],
        "pages": ex.pages,
        "ocrUsed": ex.ocr_used,
        "kind": ex.kind,
    }


@router.post("/contracts/extract")
def extract(body: TextIn, user: User = Depends(consented_user)):
    """Trích xuất tên, các bên, ngày, mốc hạn, điều khoản quan trọng bằng LLM (JSON có độ tin cậy). Chưa lưu."""
    rate_check(f"extract:{user.id}", 10, 3600)
    return extract_contract(body.text, body.file_name)


@router.get("/reminders")
def reminders(user: User = Depends(premium_user), db: Session = Depends(get_db)):
    """Các mốc sắp đến hạn theo cài đặt nhắc của người dùng."""
    from app.jobs.reminders import due_items

    out = []
    for r in db.query(ContractRow).filter_by(user_id=user.id):
        out += due_items(decrypt_json(r.data_enc), (user.settings or {}).get("reminderDays", [7, 1]), date.today())
    return sorted(out, key=lambda x: x["daysLeft"])


@router.get("/notifications")
def notifications(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(Notification).filter_by(user_id=user.id).order_by(Notification.created_at.desc()).limit(100)
    return [
        {
            "id": n.id,
            "kind": n.kind,
            "title": n.title,
            "body": n.body,
            "link": n.link,
            "data": n.data,
            "relevance": n.relevance,
            "read": n.read_at is not None,
            "createdAt": n.created_at.isoformat(),
        }
        for n in rows
    ]


@router.post("/notifications/{nid}/read")
def read_notification(nid: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    n = db.get(Notification, nid)
    if n is None or n.user_id != user.id:
        raise AppError(404, "not_found", "Không tìm thấy thông báo")
    n.read_at = n.read_at or now_utc()
    db.commit()
    return {"id": nid, "read": True}


@router.get("/alerts")
def alerts(user: User = Depends(premium_user), db: Session = Depends(get_db)):
    """Cảnh báo luật mới (F5) theo dạng frontend dùng."""
    rows = db.query(Notification).filter_by(user_id=user.id, kind="law_alert").order_by(Notification.created_at.desc())
    return [
        {
            **n.data,
            "id": str(n.id),
            "title": n.title,
            "detail": n.body,
            "date": n.created_at.date().isoformat(),
            "read": n.read_at is not None,
        }
        for n in rows
    ]


@router.post("/alerts/{nid}/read")
def read_alert(nid: int, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    return read_notification(nid, user, db)


def _msg(msg_id: str, who: str, text: str) -> dict:
    return {"id": msg_id, "from": who, "text": text, "at": now_utc().isoformat()}


LAWYER_REPLY = "Phản hồi minh hoạ: Tôi đã nhận được thông tin. Tôi sẽ xem tài liệu và trao đổi chi tiết hơn với bạn."


def _own_consult(db: Session, cid: str, user: User) -> ConsultRow:
    row = db.get(ConsultRow, cid)
    if row is None or row.user_id != user.id:
        raise AppError(404, "not_found", "Không tìm thấy lịch tư vấn")
    return row


@router.get("/consultations")
def list_consultations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(ConsultRow).filter_by(user_id=user.id).all()
    return sorted([r.data for r in rows], key=lambda d: d["createdAt"], reverse=True)


@router.post("/consultations", status_code=201)
def create_consultation(body: ConsultIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    existing = db.get(ConsultRow, body.id)
    if existing and existing.user_id != user.id:
        raise AppError(409, "id_taken", "Mã đã tồn tại")
    data = {
        "id": body.id,
        "lawyerId": body.lawyer_id,
        "kind": body.kind,
        "topic": body.topic,
        "summary": body.summary,
        "when": body.when,
        "status": "Đã xác nhận" if body.kind == "booking" else "Đã gửi",
        "saved": False,
        "createdAt": now_utc().isoformat(),
        "priority": user.plan == "business",
        "messages": [_msg(f"{body.id}-m1", "user", body.first_message)],
    }
    db.merge(ConsultRow(id=body.id, user_id=user.id, data=data))
    db.commit()
    return data


@router.post("/consultations/{cid}/messages")
def add_message(cid: str, body: MessageIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = _own_consult(db, cid, user)
    data = dict(row.data)
    data["messages"] = [
        *data["messages"],
        _msg(body.id, "user", body.text),
        _msg(f"{body.id}-r", "lawyer", LAWYER_REPLY),
    ]
    data["status"] = "Đã trả lời"
    row.data = data
    db.commit()
    return data


@router.post("/consultations/{cid}/save")
def toggle_save(cid: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = _own_consult(db, cid, user)
    row.data = {**row.data, "saved": not row.data["saved"]}
    db.commit()
    return row.data
