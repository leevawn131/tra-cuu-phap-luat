// Đăng nhập thật qua backend (khi có EXPO_PUBLIC_API_URL). Token lưu bằng expo-secure-store, tự làm mới khi hết hạn.
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./index";

const ACCESS = "vnelaw_access";
const REFRESH = "vnelaw_refresh";
export const DEMO = process.env.EXPO_PUBLIC_DEMO_MODE === "1" || !API_URL;

export type ServerUser = { id: number; name: string; email: string; role: "user" | "lawyer"; plan: "free" | "premium" | "business"; planExpires: string | null; trialUsed: boolean; emailVerified: boolean; aiConsent: boolean };

export class AuthError extends Error {}

/** fetch có giới hạn thời gian chờ: máy chủ không tới được (sai IP, khác Wi-Fi) thì báo lỗi thay vì quay vòng mãi. */
export async function fetchT(url: string, init: RequestInit = {}, ms = 30000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch {
    throw new Error("Không kết nối được máy chủ. Hãy kiểm tra mạng hoặc địa chỉ máy chủ.");
  } finally {
    clearTimeout(t);
  }
}

async function post<T>(path: string, body: unknown, token?: string | null): Promise<T> {
  const res = await fetchT(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let msg = "Không kết nối được máy chủ.";
    try { msg = ((await res.json()) as { detail?: string }).detail ?? msg; } catch { /* không có JSON */ }
    throw new AuthError(msg);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

async function save(r: { token: string; refreshToken: string }) {
  await SecureStore.setItemAsync(ACCESS, r.token);
  await SecureStore.setItemAsync(REFRESH, r.refreshToken);
}

export async function login(email: string, password: string): Promise<ServerUser> {
  const r = await post<{ token: string; refreshToken: string; user: ServerUser }>("/auth/login", { email, password });
  await save(r);
  return r.user;
}

export async function register(name: string, email: string, password: string, role: string, aiConsent: boolean): Promise<ServerUser> {
  const r = await post<{ token: string; refreshToken: string; user: ServerUser }>("/auth/register", { name, email, password, role, acceptTerms: true, aiConsent });
  await save(r);
  return r.user;
}

export const forgotPassword = (email: string) => post<void>("/auth/forgot-password", { email });

/** Gọi API có xác thực; token hết hạn thì tự làm mới một lần, hỏng hẳn thì xoá phiên. */
export async function authed<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const call = async () => {
    const token = await SecureStore.getItemAsync(ACCESS);
    return fetchT(`${API_URL}${path}`, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: init.body ? JSON.stringify(init.body) : undefined,
    }, 120000); // AI có thể mất vài chục giây
  };
  let res = await call();
  if (res.status === 401) {
    const rt = await SecureStore.getItemAsync(REFRESH);
    if (rt) {
      try { await save(await post("/auth/refresh", { refreshToken: rt })); res = await call(); } catch { await logout(); }
    }
  }
  if (!res.ok) throw new AuthError(((await res.json().catch(() => ({}))) as { detail?: string }).detail ?? "Lỗi máy chủ");
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const me = () => authed<ServerUser & Profile>("/me");

export type Profile = { username?: string | null; name: string; birthDate?: string | null; phone?: string | null };
/** Cài đặt và quyền riêng tư: sửa hồ sơ, đổi mật khẩu, đồng ý xử lý AI, xoá tài khoản. */
export const updateProfile = (p: Partial<{ name: string; username: string; birthDate: string; phone: string }>) => authed<ServerUser & Profile>("/me/profile", { method: "PATCH", body: p });
export const changePassword = (currentPassword: string, newPassword: string) => authed<void>("/me/change-password", { body: { currentPassword, newPassword } });
export const setConsent = (aiConsent: boolean) => authed<ServerUser>("/me/consent", { body: { aiConsent } });
export const deleteAccount = (password: string) => authed<void>("/me/delete", { body: { password } });

export async function logout() {
  const rt = await SecureStore.getItemAsync(REFRESH);
  await SecureStore.deleteItemAsync(ACCESS);
  await SecureStore.deleteItemAsync(REFRESH);
  if (rt && API_URL) await post("/auth/logout", { refreshToken: rt }).catch(() => undefined);
}

export const hasSession = async () => !!(await SecureStore.getItemAsync(REFRESH));
export const accessToken = () => SecureStore.getItemAsync(ACCESS);
