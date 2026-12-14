"""Số liệu gói theo báo cáo nhóm (bảng 9.1). Phải khớp frontend/src/config/plans.ts (có test kiểm tra).
Gói năm chỉ trả bằng 10 tháng nhưng dùng 12 tháng."""

PLAN_LIMITS = {"free": 10, "premium": 200, "business": 200}
PLAN_PRICES = {
    "free": {"month": 0, "year": 0},
    "premium": {"month": 59000, "year": 590000},
    "business": {"month": 199000, "year": 1990000},
}
TRIAL_DAYS = 7
REFERRAL_BONUS_DAYS = 7
PAID_FEATURES_PLANS = ("premium", "business")  # hợp đồng của tôi, cảnh báo luật mới

# Luật sư trả phí theo tháng (báo cáo nhóm, mục 9)
LAWYER_REGISTRATION_PER_MONTH = 190000
LAWYER_PRIORITY_PER_MONTH = 490000
