"""Nhắc hạn (F4) và cảnh báo luật mới (F5)."""

from datetime import date, timedelta

from app.core.security import encrypt_json
from app.db.session import SessionLocal
from app.jobs.law_alerts import run_law_alerts
from app.jobs.reminders import due_items, run_reminders
from app.models import ContractRow, LegalChange, Notification, User
from tests.conftest import make_premium, register


def test_due_items_thresholds():
    today = date(2027, 1, 10)
    c = {
        "id": "c",
        "name": "HĐ",
        "milestones": [
            {"id": "a", "label": "Đóng tiền", "date": "2027-01-17", "kind": "payment"},
            {"id": "b", "label": "Đã xử lý", "date": "2027-01-11", "kind": "payment", "done": True},
            {"id": "s", "label": "Bắt đầu", "date": "2027-01-10", "kind": "start"},
            {"id": "x", "label": "Xa", "date": "2027-03-01", "kind": "expire"},
        ],
    }
    got = due_items(c, [7, 1], today)
    assert [g["milestone"]["id"] for g in got] == ["a"] and got[0]["daysLeft"] == 7


def test_reminders_create_notifications_once(client):
    reg = register(client, "rem@vnelaw.test")
    make_premium(client, reg["token"])
    d7 = (date.today() + timedelta(days=7)).isoformat()
    with SessionLocal() as db:
        uid = db.query(User).filter_by(email="rem@vnelaw.test").first().id
        db.add(
            ContractRow(
                id="hd-rem",
                user_id=uid,
                data_enc=encrypt_json(
                    {
                        "id": "hd-rem",
                        "name": "HĐ nhắc",
                        "milestones": [{"id": "m", "label": "Hạn đóng tiền", "date": d7, "kind": "payment"}],
                    }
                ),
            )
        )
        db.commit()
        assert run_reminders(db) >= 1
        assert run_reminders(db) == 0  # không nhắc trùng
        assert db.query(Notification).filter_by(user_id=uid, kind="reminder").count() == 1


def test_law_alerts_match_contract_clause(client):
    reg = register(client, "law@vnelaw.test")
    make_premium(client, reg["token"])
    with SessionLocal() as db:
        uid = db.query(User).filter_by(email="law@vnelaw.test").first().id
        clause = {
            "id": "d3",
            "title": "Điều 3. Đặt cọc",
            "text": "Bên thuê đặt cọc để bảo đảm việc thuê nhà; tiền đặt cọc được trả lại khi hết hạn thuê",
        }
        db.add(
            ContractRow(
                id="hd-law",
                user_id=uid,
                data_enc=encrypt_json({"id": "hd-law", "name": "HĐ thuê nhà", "kind": "Thuê nhà", "clauses": [clause], "milestones": []}),
            )
        )
        db.add(LegalChange(doc_id="test-van-ban", kind="changed", unit_ids=["test-van-ban:d1:k1"], detail="test"))
        db.commit()
        assert run_law_alerts(db) >= 1
        n = db.query(Notification).filter_by(user_id=uid, kind="law_alert").first()
        assert n.data["unitId"] == "test-van-ban:d1:k1" and n.data["contractId"] == "hd-law" and "gợi ý" in n.body
        assert run_law_alerts(db) == 0  # đã xử lý
