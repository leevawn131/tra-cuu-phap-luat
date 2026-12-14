import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppUser, Role } from "./shared/state/context";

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
/** Đăng nhập mô phỏng: email chưa đăng ký sẽ được tạo tạm với vai trò Người dùng. */
export async function loginAccount(email: string, password: string): Promise<{ user?: AppUser; error?: string }> {
  const a = (await read())[email.toLowerCase()];
  if (a && a.password !== password) return { error: "Mật khẩu chưa đúng. Hãy thử lại." };
  if (a) return { user: { name: a.name, email, role: a.role } };
  return { user: { name: email.split("@")[0], email, role: "user" } };
}
