import { lawyers } from "../data/lawyers";
import type { Lawyer, LawyerProfile } from "../types";

export const ME_ID = "ls-me";

/** Chuyển hồ sơ luật sư do người dùng tự đăng ký (đã duyệt) thành thẻ luật sư. */
export function profileToLawyer(p: LawyerProfile | null): Lawyer | null {
  if (!p || p.status !== "Đã duyệt") return null;
  return { id: ME_ID, name: `${p.name} (hồ sơ của bạn, mô phỏng)`, fields: [p.field], area: p.area, years: Number(p.years) || 0, rating: 0, reviews: 0, bio: p.bio || "Hồ sơ do bạn đăng ký.", ad: !!p.promo, sample: false };
}

export function withMine(list: Lawyer[], p: LawyerProfile | null, filter: { field: string; area: string }): Lawyer[] {
  const me = profileToLawyer(p);
  const mine = me && (!filter.field || me.fields.includes(filter.field)) && (!filter.area || me.area === filter.area) ? [me] : [];
  const all = [...mine, ...list];
  // Thẻ quảng cáo lên đầu, có nhãn "Quảng cáo"
  return all.sort((a, b) => Number(!!b.ad) - Number(!!a.ad));
}

export const allLawyers = lawyers;
