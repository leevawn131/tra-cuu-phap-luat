/**
 * File cấu hình số liệu kinh doanh duy nhất (CLAUDE.md mục 3). Sửa số ở đây, không rải trong code.
 * Giá tính bằng đồng. Các mục có `provisional: true` hiển thị chữ "dự kiến" trên giao diện.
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
  premium: { id: "premium", name: "Premium", audience: "Cá nhân cần quản lý hợp đồng, hỏi đáp nhiều", priceMonth: 59000, priceYear: 399000, dailyQuestions: 200 },
  business: { id: "business", name: "Doanh nghiệp", audience: "Hộ kinh doanh, SME", priceMonth: 99000, priceYear: 699000, dailyQuestions: 200 },
};

export const TRIAL_DAYS = 7;
export const REFERRAL_BONUS_DAYS = 7;

/** Ưu đãi theo số lượng tài khoản của gói Doanh nghiệp. Chưa chốt mức giảm. */
export const BUSINESS_VOLUME_DISCOUNT = {
  minAccounts: 5,
  levels: 1,
  provisional: true,
};

/** Luật sư trả phí. */
export const LAWYER_FEES = {
  registration: 100000,
  promotions: [
    { id: "normal", name: "Normal", price: 69000, reach: 1000 },
    { id: "max", name: "Max", price: 99000, reach: 3000 },
    { id: "ultra", name: "Ultra", price: 159000, reach: 7000 },
  ],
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
