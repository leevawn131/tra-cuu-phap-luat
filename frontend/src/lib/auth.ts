import type { AppUser, Role } from "../state/context";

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
export function loginAccount(email: string, password: string): { user?: AppUser; error?: string } {
  const a = read()[email.toLowerCase()];
  if (a && a.password !== password) return { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  if (a) return { user: { name: a.name, email, role: a.role } };
  return { user: { name: email.split("@")[0], email, role: "user" } };
}

export const referralCodeOf = (email: string) => "VNELAW-" + Array.from(email).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7).toString(36).toUpperCase().padStart(4, "0");
