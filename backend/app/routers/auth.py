"""Tài khoản: đăng ký, đăng nhập (JWT truy cập + làm mới), xác thực email, quên và đổi mật khẩu, xoá tài khoản, xuất dữ liệu."""

from datetime import date, timedelta

from fastapi import APIRouter, Depends, Request
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core import plans
from app.core.clock import now_utc
from app.core.config import get_settings
from app.core.errors import AppError
from app.core.ratelimit import check as rate_check
from app.core.security import (
    create_access_token,
    decrypt_json,
    hash_password,
    new_secret_token,
    sha256,
    verify_password,
)
from app.db.session import get_db
from app.deps import current_user, effective_plan
from app.models import ConsultRow, ContractRow, EmailToken, LawyerProfileRow, Notification, RefreshToken, User
from app.schemas import (
    AuthOut,
    ChangePasswordIn,
    ConsentIn,
    DeleteAccountIn,
    EmailIn,
    LoginIn,
    ProfileIn,
    RefreshIn,
    RegisterIn,
    ResetIn,
    SettingsIn,
    SubscribeIn,
    TokenIn,
    TrialIn,
    UserOut,
)
from app.services.mailer import send_mail

router = APIRouter(tags=["Tài khoản"])
MAX_FAILED = 5
LOCK_MINUTES = 15


def to_out(u: User) -> UserOut:
    return UserOut(
        id=u.id,
        name=u.name,
        username=u.username,
        email=u.email,
        birth_date=u.birth_date.isoformat() if u.birth_date else None,
        phone=u.phone,
        role=u.role,
        plan=effective_plan(u),
        plan_expires=u.plan_expires.isoformat() if u.plan_expires else None,
        trial_used=u.trial_used,
        email_verified=u.email_verified,
        ai_consent=u.ai_consent_at is not None,
        settings=u.settings or {},
    )


def _issue(db: Session, user: User) -> AuthOut:
    raw = new_secret_token()
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=sha256(raw),
            expires_at=now_utc() + timedelta(days=get_settings().REFRESH_TOKEN_DAYS),
        )
    )
    db.commit()
    return AuthOut(token=create_access_token(user.id), refresh_token=raw, user=to_out(user))


def _email_token(db: Session, user: User, kind: str, hours: int) -> str:
    raw = new_secret_token()
    db.add(EmailToken(user_id=user.id, kind=kind, token_hash=sha256(raw), expires_at=now_utc() + timedelta(hours=hours)))
    db.commit()
    return raw


def send_verify(db: Session, user: User) -> None:
    t = _email_token(db, user, "verify", 48)
    link = f"{get_settings().APP_BASE_URL}/xac-thuc-email?token={t}"
    send_mail(
        user.email,
        "[VNeLaw] Xác thực email",
        f"Chào {user.name},\n\nBấm vào đường dẫn sau để xác thực email (hiệu lực 48 giờ):\n{link}",
    )


def _use_token(db: Session, raw: str, kind: str) -> User:
    t = db.query(EmailToken).filter_by(token_hash=sha256(raw), kind=kind).first()
    if t is None or t.used_at is not None or t.expires_at < now_utc():
        raise AppError(400, "invalid_token", "Đường dẫn không hợp lệ hoặc đã hết hạn.")
    t.used_at = now_utc()
    return db.get(User, t.user_id)


@router.post("/auth/register", response_model=AuthOut, status_code=201)
def register(body: RegisterIn, request: Request, db: Session = Depends(get_db)):
    rate_check(f"register:{request.client.host if request.client else ''}", 10, 3600)
    if not body.accept_terms:
        raise AppError(400, "terms_required", "Bạn cần đồng ý Điều khoản sử dụng và Chính sách bảo mật.")
    email = body.email.lower()
    if db.query(User).filter_by(email=email).first():
        raise AppError(409, "email_taken", "Email này đã được đăng ký")
    now = now_utc()
    user = User(
        name=body.name,
        email=email,
        password_hash=hash_password(body.password),
        role=body.role,
        tos_accepted_at=now,
        ai_consent_at=now if body.ai_consent else None,
    )
    db.add(user)
    db.commit()
    send_verify(db, user)
    return _issue(db, user)


@router.post("/auth/login", response_model=AuthOut)
def login(body: LoginIn, request: Request, db: Session = Depends(get_db)):
    """Đăng nhập bằng email hoặc tên đăng nhập. Sai 5 lần liên tiếp thì khoá 15 phút."""
    rate_check(f"login-ip:{request.client.host if request.client else ''}", 30, 600)
    ident = body.email.strip().lower()
    user = db.query(User).filter(or_(User.email == ident, User.username == ident)).first()
    if user and user.locked_until and user.locked_until > now_utc():
        raise AppError(429, "locked", f"Tài khoản tạm khoá do đăng nhập sai nhiều lần. Thử lại sau {LOCK_MINUTES} phút.")
    if user is None or not verify_password(body.password, user.password_hash):
        if user:
            user.failed_logins += 1
            if user.failed_logins >= MAX_FAILED:
                user.locked_until, user.failed_logins = now_utc() + timedelta(minutes=LOCK_MINUTES), 0
            db.commit()
        raise AppError(401, "bad_credentials", "Email, tên đăng nhập hoặc mật khẩu chưa đúng")
    user.failed_logins, user.locked_until = 0, None
    db.commit()
    return _issue(db, user)


@router.post("/auth/refresh", response_model=AuthOut)
def refresh(body: RefreshIn, db: Session = Depends(get_db)):
    """Đổi refresh token lấy cặp token mới (refresh token cũ bị thu hồi)."""
    t = db.query(RefreshToken).filter_by(token_hash=sha256(body.refresh_token)).first()
    if t is None or t.revoked_at is not None or t.expires_at < now_utc():
        raise AppError(401, "invalid_refresh", "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.")
    t.revoked_at = now_utc()
    return _issue(db, db.get(User, t.user_id))


@router.post("/auth/logout", status_code=204)
def logout(body: RefreshIn, db: Session = Depends(get_db)):
    t = db.query(RefreshToken).filter_by(token_hash=sha256(body.refresh_token)).first()
    if t and t.revoked_at is None:
        t.revoked_at = now_utc()
        db.commit()


@router.post("/auth/verify-email/request", status_code=204)
def verify_request(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rate_check(f"verify:{user.id}", 3, 3600)
    if not user.email_verified:
        send_verify(db, user)


@router.post("/auth/verify-email", response_model=UserOut)
def verify_email(body: TokenIn, db: Session = Depends(get_db)):
    user = _use_token(db, body.token, "verify")
    user.email_verified = True
    db.commit()
    return to_out(user)


@router.post("/auth/forgot-password", status_code=204)
def forgot(body: EmailIn, request: Request, db: Session = Depends(get_db)):
    """Luôn trả 204 để không lộ email nào đã đăng ký."""
    rate_check(f"forgot:{request.client.host if request.client else ''}", 5, 3600)
    user = db.query(User).filter_by(email=body.email.lower()).first()
    if user:
        t = _email_token(db, user, "reset", 1)
        link = f"{get_settings().APP_BASE_URL}/dat-lai-mat-khau?token={t}"
        send_mail(
            user.email,
            "[VNeLaw] Đặt lại mật khẩu",
            f"Bấm vào đường dẫn sau để đặt lại mật khẩu (hiệu lực 1 giờ):\n{link}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.",
        )


@router.post("/auth/reset-password", status_code=204)
def reset_password(body: ResetIn, db: Session = Depends(get_db)):
    user = _use_token(db, body.token, "reset")
    user.password_hash = hash_password(body.new_password)
    user.failed_logins, user.locked_until = 0, None
    db.query(RefreshToken).filter_by(user_id=user.id, revoked_at=None).update({RefreshToken.revoked_at: now_utc()})
    db.commit()


@router.post("/me/change-password", status_code=204)
def change_password(body: ChangePasswordIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not verify_password(body.current_password, user.password_hash):
        raise AppError(400, "bad_password", "Mật khẩu hiện tại chưa đúng")
    user.password_hash = hash_password(body.new_password)
    db.query(RefreshToken).filter_by(user_id=user.id, revoked_at=None).update({RefreshToken.revoked_at: now_utc()})
    db.commit()


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return to_out(user)


@router.patch("/me/profile", response_model=UserOut)
def update_profile(body: ProfileIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Đổi tên đăng nhập, họ và tên, ngày sinh, số điện thoại."""
    if body.name is not None:
        user.name = body.name.strip()
    if body.username is not None:
        uname = body.username.lower()
        taken = db.query(User).filter(User.username == uname, User.id != user.id).first()
        if taken or db.query(User).filter(User.email == uname).first():
            raise AppError(409, "username_taken", "Tên đăng nhập này đã có người dùng")
        user.username = uname
    if body.birth_date is not None:
        if body.birth_date == "":
            user.birth_date = None
        else:
            try:
                d = date.fromisoformat(body.birth_date)
            except ValueError as exc:
                raise AppError(400, "bad_birth_date", "Ngày sinh không hợp lệ") from exc
            if d > date.today() or d.year < 1900:
                raise AppError(400, "bad_birth_date", "Ngày sinh không hợp lệ")
            user.birth_date = d
    if body.phone is not None:
        user.phone = body.phone or None
    db.commit()
    return to_out(user)


@router.patch("/me/settings", response_model=UserOut)
def update_settings(body: SettingsIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    s = dict(user.settings or {})
    if body.reminder_days is not None:
        s["reminderDays"] = sorted({d for d in body.reminder_days if 0 < d <= 60}, reverse=True)
    if body.email_notify is not None:
        s["emailNotify"] = body.email_notify
    user.settings = s
    db.commit()
    return to_out(user)


@router.post("/me/consent", response_model=UserOut)
def consent(body: ConsentIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Đồng ý (hoặc rút lại đồng ý) cho phép gửi nội dung hợp đồng sang nhà cung cấp AI để xử lý."""
    user.ai_consent_at = now_utc() if body.ai_consent else None
    db.commit()
    return to_out(user)


@router.get("/me/export")
def export_data(user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Xuất toàn bộ dữ liệu cá nhân (đã giải mã) dưới dạng JSON."""
    return {
        "user": to_out(user).model_dump(by_alias=True),
        "contracts": [decrypt_json(r.data_enc) for r in db.query(ContractRow).filter_by(user_id=user.id)],
        "notifications": [
            {"kind": n.kind, "title": n.title, "body": n.body, "createdAt": n.created_at.isoformat()}
            for n in db.query(Notification).filter_by(user_id=user.id)
        ],
        "consultations": [r.data for r in db.query(ConsultRow).filter_by(user_id=user.id)],
        "lawyerProfile": (lp.data if (lp := db.get(LawyerProfileRow, user.id)) else None),
        "exportedAt": now_utc().isoformat(),
    }


@router.post("/me/delete", status_code=204)
def delete_account(body: DeleteAccountIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Xoá tài khoản và mọi dữ liệu liên quan (không khôi phục được)."""
    if not verify_password(body.password, user.password_hash):
        raise AppError(400, "bad_password", "Mật khẩu chưa đúng")
    for model in (ContractRow, Notification, ConsultRow, RefreshToken, EmailToken):
        db.query(model).filter_by(user_id=user.id).delete()
    db.query(LawyerProfileRow).filter_by(user_id=user.id).delete()
    db.delete(user)
    db.commit()


@router.post("/me/trial", response_model=UserOut)
def start_trial(body: TrialIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.trial_used:
        raise AppError(409, "trial_used", "Bạn đã dùng thử rồi")
    user.plan = "premium"
    user.plan_expires = date.today() + timedelta(days=plans.TRIAL_DAYS + body.extra_days)
    user.trial_used = True
    db.commit()
    return to_out(user)


@router.post("/payments/mock", response_model=UserOut)
def mock_payment(body: SubscribeIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Thanh toán mô phỏng (không thu tiền thật)."""
    user.plan = body.plan
    user.plan_expires = date.today() + timedelta(days=365 if body.term == "year" else 30)
    db.commit()
    return to_out(user)
