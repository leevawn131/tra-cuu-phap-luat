from app.core.clock import now_utc
from app.core.security import sha256
from app.db.session import SessionLocal
from app.models import EmailToken, User
from tests.conftest import auth, register


def _token_for(email: str, kind: str) -> str:
    """Tạo mã email biết trước để test (mã thật chỉ gửi qua email)."""
    from datetime import timedelta

    with SessionLocal() as db:
        u = db.query(User).filter_by(email=email).first()
        db.add(
            EmailToken(
                user_id=u.id,
                kind=kind,
                token_hash=sha256(f"tok-{kind}-{email}"),
                expires_at=now_utc() + timedelta(hours=1),
            )
        )
        db.commit()
    return f"tok-{kind}-{email}"


def test_health(client):
    h = client.get("/health").json()
    assert h["status"] == "ok" and h["dialect"] == "postgresql" and h["legalUnits"] >= 4


def test_register_requires_terms_and_strong_password(client):
    r = client.post("/auth/register", json={"name": "A", "email": "x@vnelaw.test", "password": "matkhau123"})
    assert r.status_code == 400
    r = client.post("/auth/register", json={"name": "A", "email": "x@vnelaw.test", "password": "123", "acceptTerms": True})
    assert r.status_code == 422


def test_login_refresh_logout(client):
    reg = register(client, "a@vnelaw.test")
    assert reg["user"]["plan"] == "free" and reg["user"]["emailVerified"] is False
    ok = client.post("/auth/login", json={"email": "a@vnelaw.test", "password": "matkhau123"}).json()
    new = client.post("/auth/refresh", json={"refreshToken": ok["refreshToken"]})
    assert new.status_code == 200
    # refresh token cũ đã bị thu hồi
    assert client.post("/auth/refresh", json={"refreshToken": ok["refreshToken"]}).status_code == 401
    client.post("/auth/logout", json={"refreshToken": new.json()["refreshToken"]})
    assert client.post("/auth/refresh", json={"refreshToken": new.json()["refreshToken"]}).status_code == 401
    assert client.get("/me", headers=auth("token-sai")).status_code == 401


def test_lockout_after_failed_logins(client):
    register(client, "lock@vnelaw.test")
    for _ in range(5):
        assert client.post("/auth/login", json={"email": "lock@vnelaw.test", "password": "sai-mat-khau"}).status_code == 401
    r = client.post("/auth/login", json={"email": "lock@vnelaw.test", "password": "matkhau123"})
    assert r.status_code == 429


def test_verify_email_and_reset_password(client):
    reg = register(client, "v@vnelaw.test")
    me = client.post("/auth/verify-email", json={"token": _token_for("v@vnelaw.test", "verify")}).json()
    assert me["emailVerified"] is True
    assert client.post("/auth/forgot-password", json={"email": "khong-ton-tai@vnelaw.test"}).status_code == 204
    t = _token_for("v@vnelaw.test", "reset")
    assert client.post("/auth/reset-password", json={"token": t, "newPassword": "matkhaumoi1"}).status_code == 204
    assert client.post("/auth/reset-password", json={"token": t, "newPassword": "matkhaumoi2"}).status_code == 400  # dùng lại
    assert client.post("/auth/login", json={"email": "v@vnelaw.test", "password": "matkhaumoi1"}).status_code == 200
    assert client.post("/auth/refresh", json={"refreshToken": reg["refreshToken"]}).status_code == 401  # đổi mật khẩu thu hồi phiên cũ


def test_change_password_export_delete(client):
    reg = register(client, "d@vnelaw.test")
    h = auth(reg["token"])
    assert client.post("/me/change-password", json={"currentPassword": "sai", "newPassword": "matkhaumoi1"}, headers=h).status_code == 400
    assert (
        client.post("/me/change-password", json={"currentPassword": "matkhau123", "newPassword": "matkhaumoi1"}, headers=h).status_code
        == 204
    )
    exp = client.get("/me/export", headers=h).json()
    assert exp["user"]["email"] == "d@vnelaw.test" and "contracts" in exp
    assert client.post("/me/delete", json={"password": "matkhaumoi1"}, headers=h).status_code == 204
    assert client.post("/auth/login", json={"email": "d@vnelaw.test", "password": "matkhaumoi1"}).status_code == 401


def test_settings(client):
    h = auth(register(client, "s@vnelaw.test")["token"])
    me = client.patch("/me/settings", json={"reminderDays": [30, 7, 7, 1, 99], "emailNotify": False}, headers=h).json()
    assert me["settings"] == {"reminderDays": [30, 7, 1], "emailNotify": False}


def test_update_profile(client):
    h = auth(register(client, "p@vnelaw.test")["token"])
    body = {"name": "Nguyễn A", "username": "NguyenA", "birthDate": "2000-05-01", "phone": "0912345678"}
    me = client.patch("/me/profile", json=body, headers=h).json()
    assert (me["name"], me["username"], me["birthDate"], me["phone"]) == ("Nguyễn A", "nguyena", "2000-05-01", "0912345678")
    # đăng nhập được bằng tên đăng nhập mới
    assert client.post("/auth/login", json={"email": "nguyena", "password": "matkhau123"}).status_code == 200
    # trùng tên đăng nhập, ngày sinh tương lai, số điện thoại sai thì từ chối
    h2 = auth(register(client, "q@vnelaw.test")["token"])
    assert client.patch("/me/profile", json={"username": "nguyena"}, headers=h2).status_code == 409
    assert client.patch("/me/profile", json={"birthDate": "2999-01-01"}, headers=h2).status_code == 400
    assert client.patch("/me/profile", json={"phone": "abc"}, headers=h2).status_code == 422
    # chuỗi rỗng là xoá
    me = client.patch("/me/profile", json={"birthDate": "", "phone": ""}, headers=h).json()
    assert me["birthDate"] is None and me["phone"] is None
