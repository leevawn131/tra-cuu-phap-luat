"""Phân quyền: người dùng chỉ truy cập được dữ liệu của mình. Nội dung hợp đồng được mã hoá trong CSDL."""

from app.db.session import SessionLocal
from app.models import ContractRow
from tests.conftest import auth, make_premium, register

CONTRACT = {
    "id": "hd-a1",
    "name": "Hợp đồng thuê nhà của A",
    "data": {
        "kind": "Thuê nhà",
        "parties": "Bên A | Bên B",
        "startDate": "2026-01-01",
        "endDate": "2027-01-01",
        "milestones": [],
        "clauses": [{"id": "d1", "title": "Điều 1", "text": "Tiền đặt cọc", "tags": []}],
        "keyClauses": [],
    },
}


def test_free_cannot_use_contracts(client):
    h = auth(register(client, "free1@vnelaw.test")["token"])
    assert client.get("/contracts", headers=h).status_code == 403


def test_contracts_isolated_and_encrypted(client):
    a = register(client, "owner@vnelaw.test")
    b = register(client, "other@vnelaw.test")
    ha, hb = auth(a["token"]), auth(b["token"])
    make_premium(client, a["token"])
    make_premium(client, b["token"])
    assert client.post("/contracts", json=CONTRACT, headers=ha).status_code == 201
    with SessionLocal() as db:
        raw = bytes(db.get(ContractRow, "hd-a1").data_enc)
    assert b"thu\xc3\xaa nh\xc3\xa0" not in raw and "Tiền đặt cọc".encode() not in raw  # không lưu bản rõ
    assert client.get("/contracts/hd-a1", headers=ha).json()["name"] == "Hợp đồng thuê nhà của A"
    for method, path in (("get", "/contracts/hd-a1"), ("patch", "/contracts/hd-a1"), ("delete", "/contracts/hd-a1")):
        r = getattr(client, method)(path, headers=hb, **({"json": {"data": {"name": "x"}}} if method == "patch" else {}))
        assert r.status_code == 404, (method, r.status_code)
    assert all(c["id"] != "hd-a1" for c in client.get("/contracts", headers=hb).json())
    # B không ghi đè được hợp đồng của A bằng cùng mã
    assert client.post("/contracts", json=CONTRACT, headers=hb).status_code == 409


def test_consultations_and_notifications_isolated(client):
    a = auth(register(client, "c1@vnelaw.test")["token"])
    b = auth(register(client, "c2@vnelaw.test")["token"])
    body = {"id": "tv-x", "lawyerId": "ls-a", "kind": "question", "topic": "Thuê nhà", "firstMessage": "Hỏi"}
    assert client.post("/consultations", json=body, headers=a).status_code == 201
    assert client.post("/consultations/tv-x/messages", json={"id": "m2", "text": "x"}, headers=b).status_code == 404
    assert client.get("/consultations", headers=b).json() == []
    assert client.post("/notifications/999999/read", headers=b).status_code == 404


def test_upload_requires_consent_and_validates_file(client):
    reg = register(client, "up@vnelaw.test", consent=False)
    h = auth(reg["token"])
    make_premium(client, reg["token"])
    files = {"file": ("hd.txt", "Điều 1. Thuê nhà\nBên A: Ông X\nBên B: Bà Y".encode(), "text/plain")}
    assert client.post("/contracts/upload", files=files, headers=h).status_code == 403
    client.post("/me/consent", json={"aiConsent": True}, headers=h)
    r = client.post("/contracts/upload", files=files, headers=h)
    assert r.status_code == 200 and "Thuê nhà" in r.json()["text"]
    fake = {"file": ("hd.pdf", b"khong phai pdf", "application/pdf")}
    assert client.post("/contracts/upload", files=fake, headers=h).status_code == 415
    bad = {"file": ("virus.exe", b"MZ....", "application/octet-stream")}
    assert client.post("/contracts/upload", files=bad, headers=h).status_code == 415


def test_extract_fallback_without_llm(client):
    reg = register(client, "ex@vnelaw.test")
    text = "HỢP ĐỒNG THUÊ NHÀ\nBên A: Nguyễn Văn X\nBên B: Trần Thị Y\nĐiều 1. Thời hạn từ 01/01/2027 đến 31/12/2027.\nĐiều 2. Gia hạn nếu báo trước 30 ngày."
    r = client.post("/contracts/extract", json={"text": text}, headers=auth(reg["token"])).json()
    assert r["source"] == "rules" and r["startDate"] == "2027-01-01" and r["endDate"] == "2027-12-31"
    assert len(r["clauses"]) == 2 and "name" in r["uncertain"]
