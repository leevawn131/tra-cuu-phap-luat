import { setSource } from "./status";

/** Địa chỉ backend. Đổi bằng VITE_API_URL (xem frontend/.env.example). */
export const BASE_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8010";
/** Chế độ demo: không gọi backend, dùng dữ liệu mẫu và đăng nhập mô phỏng. Bật bằng VITE_DEMO_MODE=1. */
export const DEMO: boolean = import.meta.env.VITE_DEMO_MODE === "1";
const TIMEOUT_MS = 60000;

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, message: string, code = "") {
    super(message);
    this.status = status;
    this.code = code;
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
export const getRefreshToken = () => safe.get("vnelaw-refresh");
export function setTokens(access: string | null, refresh?: string | null) {
  safe.set("vnelaw-token", access);
  if (refresh !== undefined) safe.set("vnelaw-refresh", refresh);
}
/** Giữ tên cũ cho các chỗ đang dùng. */
export const setToken = (t: string | null) => setTokens(t, t === null ? null : undefined);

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

let refreshing: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt) return false;
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: rt }) });
      if (!res.ok) return false;
      const j = (await res.json()) as { token: string; refreshToken: string };
      setTokens(j.token, j.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      setTimeout(() => { refreshing = null; }, 0);
    }
  })();
  return refreshing;
}

/** Phiên đăng nhập hết hạn hẳn: xoá token và báo cho ứng dụng đăng xuất. */
function sessionExpired() {
  setTokens(null, null);
  window.dispatchEvent(new CustomEvent("vnelaw:session-expired"));
}

type Init = { method?: string; body?: unknown; form?: FormData; timeoutMs?: number };

export async function http<T>(path: string, init: Init = {}, retried = false): Promise<T> {
  if (DEMO) throw new ApiError(0, "Chế độ demo không gọi máy chủ");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), init.timeoutMs ?? TIMEOUT_MS);
  const headers: Record<string, string> = { "X-Client-Id": clientId() };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: init.method ?? (init.body !== undefined || init.form ? "POST" : "GET"),
      headers, signal: ctrl.signal,
      body: init.form ?? (init.body === undefined ? undefined : JSON.stringify(init.body)),
    });
    if (!res.ok) {
      let detail = res.statusText;
      let code = "";
      try {
        const j = (await res.json()) as { detail?: unknown; error?: { code?: string } };
        if (typeof j.detail === "string") detail = j.detail;
        code = j.error?.code ?? "";
      } catch { /* không có JSON */ }
      if (res.status === 401 && token && !retried && !path.startsWith("/auth/")) {
        if (await tryRefresh()) return http<T>(path, init, true);
        sessionExpired();
      }
      throw new ApiError(res.status, detail, code);
    }
    setSource("api");
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  } catch (e) {
    if (isOffline(e)) setSource("mock");
    if (e instanceof DOMException && e.name === "AbortError") throw new ApiError(0, "Máy chủ phản hồi quá lâu, vui lòng thử lại.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Thử gọi API; nếu backend tắt, lỗi máy chủ hoặc đang ở chế độ demo thì dùng dữ liệu mẫu. Lỗi 4xx vẫn được ném ra. */
export async function withFallback<T>(remote: () => Promise<T>, local: () => T | Promise<T>): Promise<T> {
  if (DEMO) return local();
  try {
    return await remote();
  } catch (e) {
    if (isOffline(e)) return local();
    throw e;
  }
}

/** Gửi dữ liệu lên backend kiểu "cố gắng hết sức" khi đã đăng nhập, lỗi thì bỏ qua. */
export function pushBestEffort(fn: () => Promise<unknown>) {
  if (DEMO || !getToken()) return;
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
