"""Số liệu gói. Phải khớp frontend/src/config/plans.ts (có test kiểm tra)."""

PLAN_LIMITS = {"free": 10, "premium": 200, "business": 200}
PLAN_PRICES = {
    "free": {"month": 0, "year": 0},
    "premium": {"month": 59000, "year": 399000},
    "business": {"month": 99000, "year": 699000},
}
TRIAL_DAYS = 7
REFERRAL_BONUS_DAYS = 7
PAID_FEATURES_PLANS = ("premium", "business")  # hợp đồng của tôi, cảnh báo luật mới

LAWYER_REGISTRATION_FEE = 100000
PROMOTIONS = {
    "normal": {"name": "Normal", "price": 69000, "reach": 1000},
    "max": {"name": "Max", "price": 99000, "reach": 3000},
    "ultra": {"name": "Ultra", "price": 159000, "reach": 7000},
}
