import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppUser, Role, ServerPlan } from "./shared/state/context";
import { addDays, todayISO } from "./shared/lib/format";

const KEY = "vnelaw-accounts-v1";
type Acc = Record<string, { name: string; role: Role; password: string }>;
const read = async (): Promise<Acc> => {
  try { return JSON.parse((await AsyncStorage.getItem(KEY)) ?? "{}") as Acc; } catch { return {}; }
};
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function registerAccount(name: string, email: string, password: string, role: Role): Promise<AppUser> {
  const acc = await read();
  acc[email.toLowerCase()] = { name, role, password };
  await AsyncStorage.setItem(KEY, JSON.stringify(acc)).catch(() => undefined);
  return { name, email, role };
}
/** Tài khoản demo có sẵn để thử các gói (mật khẩu chung 12345678), khớp backend/app/seed.py. */
const PRESET: Record<string, { name: string; role: Role; plan: "premium" | "business" }> = {
  premium: { name: "Tài khoản Premium (demo)", role: "user", plan: "premium" },
  doanhnghiep: { name: "Tài khoản Doanh nghiệp (demo)", role: "user", plan: "business" },
};
export const presetPlan = (login: string): ServerPlan | null => {
  const p = PRESET[login.toLowerCase()];
  return p ? { plan: p.plan, planExpires: addDays(todayISO(), 365), trialUsed: true } : null;
};

/** Đăng nhập mô phỏng: email chưa đăng ký sẽ được tạo tạm với vai trò Người dùng. */
export async function loginAccount(email: string, password: string): Promise<{ user?: AppUser; error?: string }> {
  const pre = PRESET[email.toLowerCase()];
  if (pre) return password === "12345678" ? { user: { name: pre.name, email: `${email.toLowerCase()}@demo.vnelaw`, role: pre.role } } : { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  const a = (await read())[email.toLowerCase()];
  if (a && a.password !== password) return { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  if (a) return { user: { name: a.name, email, role: a.role } };
  return { user: { name: email.split("@")[0], email, role: "user" } };
}
