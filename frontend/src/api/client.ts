import { setSource } from "./status";

/** Địa chỉ backend. Đổi bằng biến môi trường VITE_API_URL (xem frontend/.env.example). */
export const BASE_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000";
const TIMEOUT_MS = 3500;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const safe = {
  get: (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set: (k: string, v: string | null) => {
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* bỏ qua */ }
  },
};

export const getToken = () => safe.get("vnelaw-token");
export const setToken = (t: string | null) => safe.set("vnelaw-token", t);

export function clientId(): string {
  let id = safe.get("vnelaw-client-id");
  if (!id) {
    id = `web-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    safe.set("vnelaw-client-id", id);
  }
  return id;
}

/** Lỗi mạng, hết giờ hoặc lỗi máy chủ: nên quay về dữ liệu mẫu. */
export const isOffline = (e: unknown) => !(e instanceof ApiError) || e.status >= 500;

export async function http<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const headers: Record<string, string> = { "X-Client-Id": clientId() };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  try {
    const res = await fetch(`${BASE_URL}${path}`, { method: init.method ?? "GET", headers, signal: ctrl.signal, body: init.body === undefined ? undefined : JSON.stringify(init.body) });
    if (!res.ok) {
      let detail = res.statusText;
      try {
        const j = (await res.json()) as { detail?: unknown };
        if (typeof j.detail === "string") detail = j.detail;
      } catch { /* không có JSON */ }
      throw new ApiError(res.status, detail);
    }
    setSource("api");
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  } catch (e) {
    if (isOffline(e)) setSource("mock");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Thử gọi API; nếu backend tắt hoặc lỗi máy chủ thì dùng dữ liệu mẫu. Lỗi 4xx (ví dụ 404) vẫn được ném ra. */
export async function withFallback<T>(remote: () => Promise<T>, local: () => T | Promise<T>): Promise<T> {
  try {
    return await remote();
  } catch (e) {
    if (isOffline(e)) return local();
    throw e;
  }
}

/** Gửi dữ liệu lên backend theo kiểu "cố gắng hết sức": chỉ khi đã đăng nhập bằng API, lỗi thì bỏ qua. */
export function pushBestEffort(fn: () => Promise<unknown>) {
  if (!getToken()) return;
  fn().catch(() => undefined);
}

export const qs = (p: Record<string, string | number | boolean | undefined | string[]>) => {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === "" || v === false) continue;
    if (Array.isArray(v)) v.forEach((x) => u.append(k, x));
    else u.set(k, String(v));
  }
  const s = u.toString();
  return s ? `?${s}` : "";
};
