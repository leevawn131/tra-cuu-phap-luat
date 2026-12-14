import re
from pathlib import Path

from app.core.plans import PLAN_LIMITS, PLAN_PRICES
from tests.conftest import auth, register


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_catalog_search(client):
    assert len(client.get("/news").json()) == 8
    docs = client.get("/documents", params={"q": "dat dai"}).json()
    assert docs and all("đất" in (d["title"] + d["field"]).lower() for d in docs)
    assert all(d["kind"] == "Nghị định" for d in client.get("/documents", params={"kind": "Nghị định"}).json())
    assert client.get("/documents/khong-co").status_code == 404
    assert len(client.get("/templates").json()) == 6


def test_register_login_me(client):
    reg = register(client, "a@vnelaw.test")
    assert reg["user"]["plan"] == "free"
    assert (
        client.post("/auth/register", json={"name": "x", "email": "a@vnelaw.test", "password": "123456"}).status_code
        == 409
    )
    ok = client.post("/auth/login", json={"email": "a@vnelaw.test", "password": "matkhau123"})
    assert ok.status_code == 200
    assert client.post("/auth/login", json={"email": "a@vnelaw.test", "password": "sai-mat-khau"}).status_code == 401
    me = client.get("/me", headers=auth(ok.json()["token"]))
    assert me.json()["email"] == "a@vnelaw.test"
    assert client.get("/me").status_code == 401


def test_free_chat_limit_is_10(client):
    h = {"X-Client-Id": "khach-thu-gioi-han"}
    for i in range(10):
        r = client.post("/chat", json={"question": "Hợp đồng thuê nhà cần lưu ý gì?"}, headers=h)
        assert r.status_code == 200, r.text
        assert r.json()["quota"]["left"] == 9 - i
    assert r.json()["citations"]
    blocked = client.post("/chat", json={"question": "Hợp đồng thuê nhà"}, headers=h)
    assert blocked.status_code == 429
    assert client.get("/chat/quota", headers=h).json() == {"left": 0, "limit": 10, "plan": "free"}


def test_premium_features_and_200_limit(client):
    token = register(client, "b@vnelaw.test")["token"]
    h = auth(token)
    assert client.get("/contracts", headers=h).status_code == 403
    assert (
        client.post("/payments/mock", json={"plan": "premium", "term": "year"}, headers=h).json()["plan"] == "premium"
    )
    contracts = client.get("/contracts", headers=h).json()
    assert len(contracts) == 1 and contracts[0]["name"].startswith("Hợp đồng thuê nhà")
    alerts = client.get("/alerts", headers=h).json()
    assert alerts and alerts[0]["contractId"] == contracts[0]["id"]
    assert client.get("/chat/quota", headers=h).json()["limit"] == 200


def test_trial_once(client):
    h = auth(register(client, "c@vnelaw.test")["token"])
    first = client.post("/me/trial", json={"extraDays": 7}, headers=h)
    assert first.status_code == 200 and first.json()["plan"] == "premium"
    assert client.post("/me/trial", json={}, headers=h).status_code == 409


def test_lawyer_profile_and_consultation(client):
    lawyer = register(client, "ls@vnelaw.test", role="lawyer")
    h = auth(lawyer["token"])
    body = {"name": "Luật sư Thử Nghiệm (minh hoạ)", "field": "Dân sự", "area": "Hà Nội", "years": "5", "bio": ""}
    assert client.post("/lawyers/profile", json=body, headers=h).status_code == 201
    assert client.post("/lawyers/profile", json=body, headers=h).status_code == 409
    assert client.get("/lawyers/profile/me", headers=h).json()["status"] == "Đã duyệt"
    promo = client.post("/lawyers/profile/promo", json={"packageId": "max"}, headers=h).json()
    assert promo["promo"]["reach"] == 3000
    names = [lw["name"] for lw in client.get("/lawyers").json()]
    assert "Luật sư Thử Nghiệm (minh hoạ)" in names
    user_h = auth(register(client, "d@vnelaw.test")["token"])
    new = {"id": "tv-1", "lawyerId": "ls-a", "kind": "question", "topic": "Thuê nhà", "firstMessage": "Cho tôi hỏi"}
    assert client.post("/consultations", json=new, headers=user_h).status_code == 201
    reply = client.post("/consultations/tv-1/messages", json={"id": "m2", "text": "Cảm ơn"}, headers=user_h).json()
    assert [m["from"] for m in reply["messages"]] == ["user", "user", "lawyer"]
    assert client.post("/consultations/tv-1/save", headers=user_h).json()["saved"] is True


def test_plans_match_frontend():
    ts = (Path(__file__).resolve().parents[2] / "frontend" / "src" / "config" / "plans.ts").read_text(encoding="utf-8")
    for pid in ("free", "premium", "business"):
        m = re.search(rf"{pid}: \{{[^}}]*priceMonth: (\d+), priceYear: (\d+), dailyQuestions: (\d+)", ts)
        assert m, pid
        assert (int(m[1]), int(m[2])) == (PLAN_PRICES[pid]["month"], PLAN_PRICES[pid]["year"])
        assert int(m[3]) == PLAN_LIMITS[pid]
