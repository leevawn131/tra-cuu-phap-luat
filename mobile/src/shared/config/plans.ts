/**
 * File cấu hình số liệu kinh doanh duy nhất (CLAUDE.md mục 3). Sửa số ở đây, không rải trong code.
 * Nguồn: báo cáo nhóm (DASTKN03), bảng 9.1. Giá tính bằng đồng; gói năm trả 10 tháng, dùng 12 tháng. Các mục có `provisional: true` hiển thị chữ "dự kiến" trên giao diện.
 */
export type PlanId = "free" | "premium" | "business";

export type Plan = {
  id: PlanId;
  name: string;
  audience: string;
  priceMonth: number;
  priceYear: number;
  dailyQuestions: number;
};

export const PLANS: Record<PlanId, Plan> = {
  free: { id: "free", name: "Free", audience: "Người dùng bình thường", priceMonth: 0, priceYear: 0, dailyQuestions: 10 },
  premium: { id: "premium", name: "Premium", audience: "Cá nhân cần quản lý hợp đồng, hỏi đáp nhiều", priceMonth: 59000, priceYear: 590000, dailyQuestions: 200 },
  business: { id: "business", name: "Doanh nghiệp", audience: "Hộ kinh doanh, SME", priceMonth: 199000, priceYear: 1990000, dailyQuestions: 200 },
};

export const TRIAL_DAYS = 7;
export const REFERRAL_BONUS_DAYS = 7;

/** Ưu đãi theo số lượng tài khoản của gói Doanh nghiệp. Chưa chốt mức giảm. */
export const BUSINESS_VOLUME_DISCOUNT = {
  minAccounts: 5,
  levels: 1,
  provisional: true,
};

/** Gói năm chỉ trả bằng 10 tháng nhưng dùng 12 tháng (báo cáo nhóm, mục 8.3). */
export const YEAR_PAID_MONTHS = 10;

/** Gói Doanh nghiệp: số tài khoản thành viên tối đa trong một đơn vị (demo). */
export const BUSINESS_MAX_MEMBERS = 10;

/** Luật sư trả phí theo tháng (báo cáo nhóm, mục 9). */
export const LAWYER_FEES = {
  registrationPerMonth: 190000, // đăng ký hồ sơ trong danh sách gợi ý luật sư
  priorityPerMonth: 490000, // ưu tiên hiển thị khi người dùng chọn đúng lĩnh vực và khu vực (tính thêm)
};

/** Quyền theo gói (bản thảo, CLAUDE.md mục 3). */
export const FEATURE_ACCESS = {
  summarizePaste: ["free", "premium", "business"],
  summarizeUpload: ["premium", "business"],
  highlightAsk: ["premium", "business"],
  myContracts: ["premium", "business"],
  contractAlerts: ["premium", "business"],
  templateView: ["free", "premium", "business"],
  templateSave: ["premium", "business"],
} as const satisfies Record<string, readonly PlanId[]>;

export type Feature = keyof typeof FEATURE_ACCESS;

export function canUse(plan: PlanId, feature: Feature): boolean {
  return (FEATURE_ACCESS[feature] as readonly PlanId[]).includes(plan);
}

export function formatVnd(n: number): string {
  return n === 0 ? "0 đ" : `${n.toLocaleString("vi-VN")} đ`;
}
