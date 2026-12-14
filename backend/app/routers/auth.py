from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core import plans
from app.core.security import create_token, hash_password, verify_password
from app.db.session import get_db
from app.deps import current_user, effective_plan
from app.models import User
from app.schemas import AuthOut, LoginIn, RegisterIn, SubscribeIn, TrialIn, UserOut
from app.seed import seed_user_demo_data

router = APIRouter(tags=["Tài khoản"])


def to_out(u: User) -> UserOut:
    return UserOut(
        id=u.id,
        name=u.name,
        username=u.username,
        email=u.email,
        role=u.role,
        plan=effective_plan(u),
        plan_expires=u.plan_expires.isoformat() if u.plan_expires else None,
        trial_used=u.trial_used,
    )


@router.post("/auth/register", response_model=AuthOut, status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    email = body.email.lower()
    if db.query(User).filter_by(email=email).first():
        raise HTTPException(status_code=409, detail="Email này đã được đăng ký")
    user = User(
        name=body.name,
        email=email,
        password_hash=hash_password(body.password),
        role=body.role,
    )
    db.add(user)
    db.commit()
    seed_user_demo_data(db, user.id)
    return AuthOut(token=create_token(user.id), user=to_out(user))


@router.post("/auth/login", response_model=AuthOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    ident = body.email.strip().lower()
    user = db.query(User).filter((User.email == ident) | (User.username == ident)).first()
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email, tên đăng nhập hoặc mật khẩu chưa đúng")
    return AuthOut(token=create_token(user.id), user=to_out(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return to_out(user)


@router.post("/me/trial", response_model=UserOut)
def start_trial(body: TrialIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.trial_used:
        raise HTTPException(status_code=409, detail="Bạn đã dùng thử rồi")
    user.plan = "premium"
    user.plan_expires = date.today() + timedelta(days=plans.TRIAL_DAYS + body.extra_days)
    user.trial_used = True
    db.commit()
    return to_out(user)


@router.post("/payments/mock", response_model=UserOut)
def mock_payment(body: SubscribeIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Thanh toán mô phỏng (không thu tiền thật): đổi gói và đặt hạn dùng."""
    days = 365 if body.term == "year" else 30
    user.plan = body.plan
    user.plan_expires = date.today() + timedelta(days=days)
    db.commit()
    return to_out(user)
