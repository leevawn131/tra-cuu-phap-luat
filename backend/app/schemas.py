"""Kiểu dữ liệu vào/ra. Khoá JSON dùng camelCase để khớp frontend và mobile."""

from typing import Any

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

EMAIL = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"
PASSWORD = Field(min_length=8, max_length=128)


class Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class UserOut(Camel):
    id: int
    name: str
    username: str | None = None
    email: str
    birth_date: str | None = None
    phone: str | None = None
    role: str
    plan: str
    plan_expires: str | None = None
    trial_used: bool = False
    email_verified: bool = False
    ai_consent: bool = False
    settings: dict = {}


class RegisterIn(Camel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(pattern=EMAIL, max_length=200)
    password: str = PASSWORD
    role: str = Field(default="user", pattern="^(user|lawyer)$")
    accept_terms: bool = False
    ai_consent: bool = False


class LoginIn(Camel):
    """Đăng nhập bằng email hoặc tên đăng nhập."""

    email: str = Field(min_length=1, max_length=200)
    password: str = Field(min_length=1, max_length=128)


class AuthOut(Camel):
    token: str
    refresh_token: str
    user: UserOut


class RefreshIn(Camel):
    refresh_token: str = Field(min_length=10, max_length=200)


class TokenIn(Camel):
    token: str = Field(min_length=10, max_length=200)


class EmailIn(Camel):
    email: str = Field(pattern=EMAIL, max_length=200)


class ResetIn(Camel):
    token: str = Field(min_length=10, max_length=200)
    new_password: str = PASSWORD


class ChangePasswordIn(Camel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = PASSWORD


class DeleteAccountIn(Camel):
    password: str = Field(min_length=1, max_length=128)


class ProfileIn(Camel):
    """Sửa hồ sơ: chỉ trường nào gửi lên mới đổi. Chuỗi rỗng ở ngày sinh, số điện thoại nghĩa là xoá."""

    name: str | None = Field(default=None, min_length=1, max_length=120)
    username: str | None = Field(default=None, pattern=r"^[a-zA-Z0-9_.]{3,40}$")
    birth_date: str | None = Field(default=None, pattern=r"^(\d{4}-\d{2}-\d{2})?$")
    phone: str | None = Field(default=None, pattern=r"^(\+?\d{9,15})?$")


class SettingsIn(Camel):
    reminder_days: list[int] | None = None
    email_notify: bool | None = None


class ConsentIn(Camel):
    ai_consent: bool


class SubscribeIn(Camel):
    plan: str = Field(pattern="^(premium|business)$")
    term: str = Field(pattern="^(month|year)$")


class TrialIn(Camel):
    extra_days: int = Field(default=0, ge=0, le=30)


class ChatIn(Camel):
    question: str = Field(min_length=1, max_length=1000)


class ExplainIn(Camel):
    quote: str = Field(min_length=2, max_length=2000)
    mode: str = Field(default="explain", pattern="^(explain|basis)$")
    context: str = Field(default="", max_length=3000)


class TextIn(Camel):
    text: str = Field(min_length=20, max_length=60000)
    file_name: str = Field(default="Hợp đồng", max_length=200)


class Citation(Camel):
    unit_id: str
    doc_id: str
    label: str
    note: str | None = None
    url: str
    source_url: str
    excerpt: str


class QuotaOut(Camel):
    left: int
    limit: int
    plan: str


class ChatOut(Camel):
    text: str
    citations: list[Citation]
    follow_ups: list[str]
    suggest_lawyer: bool = False
    grounded: bool = True
    quota: QuotaOut
    source: str
    notice: str | None = None


class ContractPatch(Camel):
    data: dict[str, Any]


class ContractIn(Camel):
    id: str = Field(min_length=1, max_length=80)
    name: str = Field(min_length=1, max_length=300)
    data: dict[str, Any]


class ConsultIn(Camel):
    id: str
    lawyer_id: str
    kind: str = Field(pattern="^(question|booking)$")
    topic: str
    summary: str = ""
    when: str | None = None
    first_message: str = Field(min_length=1)


class MessageIn(Camel):
    id: str
    text: str = Field(min_length=1)


class LawyerProfileIn(Camel):
    name: str = Field(min_length=1)
    field: str
    area: str
    years: str
    bio: str = ""


class PromoIn(Camel):
    package_id: str
