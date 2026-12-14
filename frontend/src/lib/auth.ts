import type { AppUser, Role, ServerPlan } from "../state/context";
import { addDays, todayISO } from "./format";

const KEY = "vnelaw-accounts-v1";
type Acc = Record<string, { name: string; role: Role; password: string }>;

const read = (): Acc => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Acc; } catch { return {}; }
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function registerAccount(name: string, email: string, password: string, role: Role): AppUser {
  const acc = read();
  acc[email.toLowerCase()] = { name, role, password };
  try { localStorage.setItem(KEY, JSON.stringify(acc)); } catch { /* bỏ qua */ }
  return { name, email, role };
}

/** Đăng nhập mô phỏng: tài khoản chưa đăng ký sẽ được tạo tạm với vai trò Người dùng. */
/** Tài khoản demo có sẵn để thử các gói (mật khẩu chung 12345678). Khớp backend/app/seed.py. */
const PRESET: Record<string, { name: string; role: Role; password: string; plan: "premium" | "business" }> = {
  premium: { name: "Tài khoản Premium (demo)", role: "user", password: "12345678", plan: "premium" },
  doanhnghiep: { name: "Tài khoản Doanh nghiệp (demo)", role: "user", password: "12345678", plan: "business" },
};

export function presetPlan(login: string): ServerPlan | null {
  const p = PRESET[login.toLowerCase()];
  return p ? { plan: p.plan, planExpires: addDays(todayISO(), 365), trialUsed: true } : null;
}

export function loginAccount(email: string, password: string): { user?: AppUser; error?: string } {
  const pre = PRESET[email.toLowerCase()];
  if (pre) return pre.password === password ? { user: { name: pre.name, email: `${email.toLowerCase()}@demo.vnelaw`, role: pre.role } } : { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  const a = read()[email.toLowerCase()];
  if (a && a.password !== password) return { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  if (a) return { user: { name: a.name, email, role: a.role } };
  return { user: { name: email.split("@")[0], email, role: "user" } };
}

export const referralCodeOf = (email: string) => "VNELAW-" + Array.from(email).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7).toString(36).toUpperCase().padStart(4, "0");
