// AI thật cho mobile (hỏi đáp RAG, tóm tắt, đọc tệp). Chế độ demo hoặc lỗi mạng thì dùng dữ liệu mẫu, có đánh dấu "sample".
import { API_URL } from "./index";
import { AuthError, DEMO, accessToken, authed, fetchT } from "./auth";
import { cannedAnswer } from "../shared/data/chat";
import type { Canned } from "../shared/data/chat";
import { summarize as localSummarize } from "../shared/lib/summarize";
import type { Summary } from "../shared/lib/summarize";
import type { Extracted } from "../shared/lib/extract";
import type { UserContract } from "../shared/types";

export type AiAnswer = Canned & { source?: string; grounded?: boolean; notice?: string | null; sample?: boolean };
export type AiSummary = Summary & { sample?: boolean };

const wait = <T,>(v: T, ms: number) => new Promise<T>((res) => setTimeout(() => res(v), ms));
/** Lỗi do máy chủ trả về (hết lượt, quá nhanh, chưa đồng ý AI...) thì báo cho người dùng; lỗi mạng thì dùng dữ liệu mẫu. */
const isServerError = (e: unknown) => e instanceof AuthError;

export async function ask(question: string): Promise<AiAnswer> {
  if (DEMO) return { ...(await wait(cannedAnswer(question), 900)), sample: true };
  try {
    return await authed<AiAnswer>("/chat", { body: { question } });
  } catch (e) {
    if (isServerError(e)) throw e;
    return { ...cannedAnswer(question), sample: true };
  }
}

export async function summarizeText(text: string): Promise<AiSummary> {
  if (DEMO) return { ...(await wait(localSummarize(text), 900)), sample: true };
  try {
    return await authed<AiSummary>("/ai/summarize", { body: { text } });
  } catch (e) {
    if (isServerError(e)) throw e;
    return { ...localSummarize(text), sample: true };
  }
}

/** F3: giải thích đoạn bôi đen hoặc nêu căn cứ, kèm ngữ cảnh hợp đồng. */
export async function explain(quote: string, mode: "explain" | "basis", context: string): Promise<AiAnswer> {
  if (DEMO) return { ...(await wait(cannedAnswer(quote), 800)), sample: true };
  try {
    return await authed<AiAnswer>("/ai/explain", { body: { quote, mode, context: context.slice(0, 4000) } });
  } catch (e) {
    if (isServerError(e)) throw e;
    return { ...cannedAnswer(quote), sample: true };
  }
}

/** F4: trích xuất thông tin hợp đồng bằng LLM ở máy chủ (chưa lưu). */
export const extractOnServer = (text: string, fileName: string) => authed<Extracted & { source: "llm" | "rules" }>("/contracts/extract", { body: { text, fileName } });

/** Đồng bộ hợp đồng (máy chủ mã hoá khi lưu). Chỉ gọi khi đã đăng nhập thật; lỗi thì bỏ qua, dữ liệu trên máy vẫn còn. */
export const contractsApi = {
  list: () => authed<UserContract[]>("/contracts"),
  save: (c: UserContract) => authed("/contracts", { body: { id: c.id, name: c.name, data: c } }),
  update: (id: string, p: Partial<UserContract>) => authed(`/contracts/${id}`, { method: "PATCH", body: { data: p } }),
  remove: (id: string) => authed(`/contracts/${id}`, { method: "DELETE" }),
};

export type ServerNotification = {
  id: number; kind: "reminder" | "law_alert" | "system"; title: string; body: string; link: string | null;
  data: { contractId?: string; clauseId?: string; clauseLabel?: string; level?: "Cao" | "Trung bình" | "Thấp" }; read: boolean; createdAt: string;
};
/** F5: cảnh báo luật mới thật (sinh khi cập nhật kho văn bản). Chưa đăng nhập thật thì trả rỗng. */
export const notificationsApi = {
  list: () => authed<ServerNotification[]>("/notifications").catch(() => [] as ServerNotification[]),
  read: (id: number) => authed(`/notifications/${id}/read`, { method: "POST" }).catch(() => undefined),
};

/** Gửi tệp (PDF, Word, ảnh) lên máy chủ để đọc chữ (có OCR). Cần Premium và đã đồng ý xử lý bằng AI. */
export async function uploadFile(uri: string, name: string, mimeType: string): Promise<{ text: string; ocrUsed: boolean }> {
  if (DEMO) throw new AuthError("Đọc tệp thật cần kết nối máy chủ (đang ở chế độ dữ liệu mẫu).");
  const form = new FormData();
  form.append("file", { uri, name, type: mimeType } as unknown as Blob);
  const token = await accessToken();
  const res = await fetchT(`${API_URL}/contracts/upload`, { method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: form }, 180000);
  if (!res.ok) throw new AuthError(((await res.json().catch(() => ({}))) as { detail?: string }).detail ?? "Không đọc được tệp.");
  return (await res.json()) as { text: string; ocrUsed: boolean };
}
