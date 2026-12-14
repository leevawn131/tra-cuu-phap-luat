"""Dữ liệu của riêng người dùng: hợp đồng, cảnh báo luật mới, lịch tư vấn."""

from app.core.clock import now_utc

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import current_user, premium_user
from app.models import AlertRow, ConsultRow, ContractRow, User
from app.schemas import ConsultIn, ContractIn, MessageIn

router = APIRouter(tags=["Của tôi"])


@router.get("/contracts")
def list_contracts(user: User = Depends(premium_user), db: Session = Depends(get_db)):
    return [r.data for r in db.query(ContractRow).filter_by(user_id=user.id).all()]


@router.post("/contracts", status_code=201)
def add_contract(body: ContractIn, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    row = ContractRow(
        id=body.id,
        user_id=user.id,
        data={**body.data, "id": body.id, "name": body.name},
    )
    db.merge(row)
    db.commit()
    return row.data


@router.get("/contracts/{contract_id}")
def get_contract(contract_id: str, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    row = db.get(ContractRow, contract_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(404, "Không tìm thấy hợp đồng")
    return row.data


@router.delete("/contracts/{contract_id}", status_code=204)
def delete_contract(contract_id: str, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    row = db.get(ContractRow, contract_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(404, "Không tìm thấy hợp đồng")
    db.delete(row)
    db.commit()


@router.get("/alerts")
def list_alerts(user: User = Depends(premium_user), db: Session = Depends(get_db)):
    """Thông báo luật mới (dữ liệu minh hoạ gắn với hợp đồng thuê nhà mẫu)."""
    return [{**r.data, "read": r.read} for r in db.query(AlertRow).filter_by(user_id=user.id).all()]


@router.post("/alerts/{alert_id}/read")
def read_alert(alert_id: str, user: User = Depends(premium_user), db: Session = Depends(get_db)):
    row = db.get(AlertRow, alert_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(404, "Không tìm thấy thông báo")
    row.read = True
    db.commit()
    return {"id": alert_id, "read": True}


def _msg(msg_id: str, who: str, text: str) -> dict:
    return {
        "id": msg_id,
        "from": who,
        "text": text,
        "at": now_utc().isoformat(),
    }


LAWYER_REPLY = "Phản hồi minh hoạ: Tôi đã nhận được thông tin. Tôi sẽ xem tài liệu và trao đổi chi tiết hơn với bạn."


@router.get("/consultations")
def list_consultations(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(ConsultRow).filter_by(user_id=user.id).all()
    return sorted([r.data for r in rows], key=lambda d: d["createdAt"], reverse=True)


@router.post("/consultations", status_code=201)
def create_consultation(body: ConsultIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    now = now_utc().isoformat()
    data = {
        "id": body.id,
        "lawyerId": body.lawyer_id,
        "kind": body.kind,
        "topic": body.topic,
        "summary": body.summary,
        "when": body.when,
        "status": "Đã xác nhận" if body.kind == "booking" else "Đã gửi",
        "saved": False,
        "createdAt": now,
        "messages": [_msg(f"{body.id}-m1", "user", body.first_message)],
    }
    db.merge(ConsultRow(id=body.id, user_id=user.id, data=data))
    db.commit()
    return data


@router.post("/consultations/{cid}/messages")
def add_message(
    cid: str,
    body: MessageIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    row = db.get(ConsultRow, cid)
    if row is None or row.user_id != user.id:
        raise HTTPException(404, "Không tìm thấy lịch tư vấn")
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
    row = db.get(ConsultRow, cid)
    if row is None or row.user_id != user.id:
        raise HTTPException(404, "Không tìm thấy lịch tư vấn")
    row.data = {**row.data, "saved": not row.data["saved"]}
    db.commit()
    return row.data
