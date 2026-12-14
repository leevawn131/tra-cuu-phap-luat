"""Kiểu dữ liệu vào/ra. Khoá JSON dùng camelCase để khớp frontend và mobile."""

from typing import Any

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

EMAIL = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"


class Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class UserOut(Camel):
    id: int
    name: str
    username: str | None = None
    email: str
    role: str
    plan: str
    plan_expires: str | None = None
    trial_used: bool = False


class RegisterIn(Camel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(pattern=EMAIL)
    password: str = Field(min_length=6, max_length=100)
    role: str = Field(default="user", pattern="^(user|lawyer)$")


class LoginIn(Camel):
    """Đăng nhập bằng email hoặc tên đăng nhập (ví dụ premium, doanhnghiep)."""

    email: str = Field(min_length=1, max_length=200)
    password: str


class AuthOut(Camel):
    token: str
    user: UserOut


class SubscribeIn(Camel):
    plan: str = Field(pattern="^(premium|business)$")
    term: str = Field(pattern="^(month|year)$")


class TrialIn(Camel):
    extra_days: int = Field(default=0, ge=0, le=30)


class ChatIn(Camel):
    question: str = Field(min_length=1, max_length=2000)


class Citation(Camel):
    doc_id: str
    label: str
    note: str | None = None


class QuotaOut(Camel):
    left: int
    limit: int
    plan: str


class ChatOut(Camel):
    text: str
    citations: list[Citation]
    follow_ups: list[str]
    suggest_lawyer: bool = False
    quota: QuotaOut
    source: str = "mock"


class ContractPatch(Camel):
    data: dict[str, Any]


class ContractIn(Camel):
    """Hợp đồng người dùng gửi lên. Phần còn lại giữ nguyên như frontend (camelCase)."""

    id: str
    name: str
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
