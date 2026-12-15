// Lớp truy cập dữ liệu. Gọi backend trước; nếu backend tắt hoặc lỗi thì tự dùng dữ liệu mẫu để giao diện không vỡ.
import { documents, docById } from "../data/documents";
import { latestNews, newsById } from "../data/news";
import { templates, templateById } from "../data/templates";
import { lawyers, lawyerById } from "../data/lawyers";
import { sampleAlerts } from "../data/contracts";
import { cannedAnswer } from "../data/chat";
import type { Canned } from "../data/chat";
import { matches } from "../lib/format";
import { ApiError, DEMO, getRefreshToken, getToken, http, pushBestEffort, qs, setTokens, withFallback } from "./client";
import type { AlertItem, Citation, ConsultMessage, Consultation, ContractTemplate, DocKind, LegalDoc, Lawyer, LawyerProfile, NewsItem, UserContract } from "../types";

const wait = <T,>(v: T, ms = 300) => new Promise<T>((res) => setTimeout(() => res(v), ms));
const notFound = <T,>(p: Promise<T>) => p.catch((e) => { if (e instanceof ApiError && e.status === 404) return undefined; throw e; });

export type DocQuery = { q?: string; kinds?: DocKind[]; field?: string; year?: string; status?: string; onlyNew?: boolean };
export type Quota = { left: number; limit: number; plan: string };
export type ServerUser = {
  id: number; name: string; username?: string | null; email: string; birthDate?: string | null; phone?: string | null; role: "user" | "lawyer"; plan: "free" | "premium" | "business";
  planExpires: string | null; trialUsed: boolean; emailVerified: boolean; aiConsent: boolean; settings: { reminderDays?: number[]; emailNotify?: boolean };
};
export type AuthResult = { token: string; refreshToken: string; user: ServerUser };
export type AiAnswer = Canned & { quota?: Quota; source?: string; grounded?: boolean; notice?: string | null };
export type ServerSummary = { kind: string; sections: { label: string; value: string }[]; flags: { clause: string; level: "Cao" | "Trung bình" | "Thấp"; note: string; citations?: Citation[] }[]; quota?: Quota };
export type ServerExtract = Omit<UserContract, "id"> & { uncertain: string[]; confidence: Record<string, number>; source: "llm" | "rules" };
export type ServerNotification = { id: number; kind: "reminder" | "law_alert" | "system"; title: string; body: string; link: string | null; data: Record<string, unknown>; relevance: number | null; read: boolean; createdAt: string };
export type LegalDocDetail = LegalDoc & { sourceName?: string; sourceUrl?: string; note?: string; articles?: { no: string; title: string; chapter: string | null; section: string | null; units: { id: string; clauseNo: string | null; text: string }[] }[] };

export const api = {
  searchDocuments: (f: DocQuery): Promise<LegalDoc[]> =>
    withFallback(
      () => http<LegalDoc[]>(`/documents${qs({ q: f.q, kind: f.kinds, field: f.field, year: f.year, status: f.status, only_new: f.onlyNew })}`),
      () => wait(
        documents
          .filter((d) => (f.kinds ? f.kinds.includes(d.kind) : true))
          .filter((d) => (f.field ? d.field === f.field : true))
          .filter((d) => (f.year ? String(d.year) === f.year : true))
          .filter((d) => (f.status ? d.status === f.status : true))
          .filter((d) => (f.onlyNew ? d.isNew : true))
          .filter((d) => (f.q ? matches(`${d.title} ${d.number} ${d.field} ${d.summary}`, f.q) : true))
          .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate)),
      ),
    ),
  getDocument: (id: string): Promise<LegalDoc | undefined> => withFallback(() => notFound(http<LegalDoc>(`/documents/${id}`)), () => wait(docById(id))),
  listNews: (category?: string, q?: string): Promise<NewsItem[]> =>
    withFallback(
      () => http<NewsItem[]>(`/news${qs({ category, q })}`),
      () => wait(latestNews.filter((n) => (category ? n.category === category : true)).filter((n) => (q ? matches(`${n.title} ${n.summary}`, q) : true))),
    ),
  getNews: (id: number): Promise<NewsItem | undefined> => withFallback(() => notFound(http<NewsItem>(`/news/${id}`)), () => wait(newsById(id))),
  searchTemplates: (q: string, kind: string): Promise<ContractTemplate[]> =>
    withFallback(
      () => http<ContractTemplate[]>(`/templates${qs({ q, kind })}`),
      () => wait(templates.filter((t) => (kind ? t.kind === kind : true)).filter((t) => (q ? matches(`${t.name} ${t.desc} ${t.kind}`, q) : true))),
    ),
  getTemplate: (id: string): Promise<ContractTemplate | undefined> => withFallback(() => notFound(http<ContractTemplate>(`/templates/${id}`)), () => wait(templateById(id))),
  listLawyers: (field: string, area: string): Promise<Lawyer[]> =>
    withFallback(
      () => http<Lawyer[]>(`/lawyers${qs({ field, area })}`),
      () => wait(lawyers.filter((l) => (field ? l.fields.includes(field) : true)).filter((l) => (area ? l.area === area : true))),
    ),
  getLawyer: (id: string): Promise<Lawyer | undefined> => withFallback(() => notFound(http<Lawyer>(`/lawyers/${id}`)), () => wait(lawyerById(id))),
  listAlerts: (): Promise<AlertItem[]> =>
    withFallback(
      () => (getToken() ? http<AlertItem[]>("/alerts") : Promise.reject(new Error("offline"))),
      () => wait(sampleAlerts, 250),
    ).catch(() => wait(sampleAlerts, 250)),

  /** Hỏi đáp RAG (trích dẫn đã hậu kiểm ở server). Lỗi 429: hết lượt hoặc hỏi quá nhanh. Backend tắt hoặc demo: trả lời mẫu. */
  ask: (question: string): Promise<AiAnswer> =>
    withFallback(
      () => http<AiAnswer>("/chat", { body: { question } }),
      async () => ({ ...(await wait(cannedAnswer(question), 900)), source: "mock", grounded: true }),
    ),
  /** F3: giải thích đoạn bôi đen (mode explain) hoặc nêu căn cứ (mode basis). */
  explain: (quote: string, mode: "explain" | "basis", context: string): Promise<AiAnswer> =>
    withFallback(
      () => http<AiAnswer>("/ai/explain", { body: { quote, mode, context } }),
      async () => ({ ...(await wait(cannedAnswer(quote), 800)), source: "mock", grounded: true }),
    ),
  /** F2: tóm tắt văn bản dán vào (server dùng LLM). Ném lỗi 503 nếu AI tạm thời không dùng được. */
  summarize: (text: string) => http<ServerSummary>("/ai/summarize", { body: { text } }),

  // Tài khoản
  login: (email: string, password: string): Promise<AuthResult | null> =>
    withFallback(async () => {
      const r = await http<AuthResult>("/auth/login", { body: { email, password } });
      setTokens(r.token, r.refreshToken);
      return r;
    }, () => null),
  register: (name: string, email: string, password: string, role: "user" | "lawyer", acceptTerms: boolean, aiConsent: boolean): Promise<AuthResult | null> =>
    withFallback(async () => {
      const r = await http<AuthResult>("/auth/register", { body: { name, email, password, role, acceptTerms, aiConsent } });
      setTokens(r.token, r.refreshToken);
      return r;
    }, () => null),
  logout: async () => {
    const rt = getRefreshToken();
    setTokens(null, null);
    if (rt && !DEMO) await http("/auth/logout", { body: { refreshToken: rt } }).catch(() => undefined);
  },
  me: () => http<ServerUser>("/me"),
  forgotPassword: (email: string) => http<void>("/auth/forgot-password", { body: { email } }),
  resetPassword: (token: string, newPassword: string) => http<void>("/auth/reset-password", { body: { token, newPassword } }),
  verifyEmail: (token: string) => http<ServerUser>("/auth/verify-email", { body: { token } }),
  resendVerify: () => http<void>("/auth/verify-email/request", { method: "POST" }),
  changePassword: (currentPassword: string, newPassword: string) => http<void>("/me/change-password", { body: { currentPassword, newPassword } }),
  updateProfile: (p: { name?: string; username?: string; birthDate?: string; phone?: string }) => http<ServerUser>("/me/profile", { method: "PATCH", body: p }),
  deleteAccount: (password: string) => http<void>("/me/delete", { body: { password } }),
  exportData: () => http<Record<string, unknown>>("/me/export"),
  setConsent: (aiConsent: boolean) => http<ServerUser>("/me/consent", { body: { aiConsent } }),
  saveSettings: (reminderDays: number[], emailNotify: boolean) => http<ServerUser>("/me/settings", { method: "PATCH", body: { reminderDays, emailNotify } }),

  // Hợp đồng thật
  uploadContract: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http<{ fileName: string; text: string; pages: number; ocrUsed: boolean }>("/contracts/upload", { form, timeoutMs: 180000 });
  },
  extractContract: (text: string, fileName: string) => http<ServerExtract>("/contracts/extract", { body: { text, fileName }, timeoutMs: 180000 }),
  notifications: () => http<ServerNotification[]>("/notifications"),
  readNotification: (id: number) => http(`/notifications/${id}/read`, { method: "POST" }),
  getDocumentDetail: (id: string) => withFallback(() => notFound(http<LegalDocDetail>(`/documents/${id}`)), () => wait(docById(id) as LegalDocDetail | undefined)),

  // Đẩy dữ liệu lên backend khi đã đăng nhập bằng API (cố gắng hết sức, lỗi thì bỏ qua; giao diện vẫn dùng dữ liệu cục bộ).
  pushSubscribe: (plan: string, term: string) => pushBestEffort(() => http("/payments/mock", { method: "POST", body: { plan, term } })),
  pushTrial: (extraDays: number) => pushBestEffort(() => http("/me/trial", { method: "POST", body: { extraDays } })),
  pushContract: (c: UserContract) => pushBestEffort(() => http("/contracts", { method: "POST", body: { id: c.id, name: c.name, data: c } })),
  pushUpdateContract: (id: string, p: Partial<UserContract>) => pushBestEffort(() => http(`/contracts/${id}`, { method: "PATCH", body: { data: p } })),
  listContracts: (): Promise<UserContract[] | null> => withFallback(() => (getToken() ? http<UserContract[]>("/contracts") : Promise.resolve(null)), () => null).catch(() => null),
  pushRemoveContract: (id: string) => pushBestEffort(() => http(`/contracts/${id}`, { method: "DELETE" })),
  pushConsultation: (c: Consultation) =>
    pushBestEffort(() => http("/consultations", { method: "POST", body: { id: c.id, lawyerId: c.lawyerId, kind: c.kind, topic: c.topic, summary: c.summary, when: c.when, firstMessage: c.messages[0]?.text ?? "" } })),
  pushMessage: (id: string, m: ConsultMessage) => pushBestEffort(() => http(`/consultations/${id}/messages`, { method: "POST", body: { id: m.id, text: m.text } })),
  pushLawyerProfile: (p: LawyerProfile) => pushBestEffort(() => http("/lawyers/profile", { method: "POST", body: { name: p.name, field: p.field, area: p.area, years: p.years, bio: p.bio } })),
  pushPromo: () => pushBestEffort(() => http("/lawyers/profile/promo", { method: "POST", body: { packageId: "priority" } })),
};
