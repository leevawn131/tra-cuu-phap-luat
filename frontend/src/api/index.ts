// Lớp truy cập dữ liệu. Gọi backend trước; nếu backend tắt hoặc lỗi thì tự dùng dữ liệu mẫu để giao diện không vỡ.
import { documents, docById } from "../data/documents";
import { latestNews, newsById } from "../data/news";
import { templates, templateById } from "../data/templates";
import { lawyers, lawyerById } from "../data/lawyers";
import { sampleAlerts } from "../data/contracts";
import { cannedAnswer } from "../data/chat";
import type { Canned } from "../data/chat";
import { matches } from "../lib/format";
import { ApiError, getToken, http, pushBestEffort, qs, setToken, withFallback } from "./client";
import type { AlertItem, ConsultMessage, Consultation, ContractTemplate, DocKind, LegalDoc, Lawyer, LawyerProfile, NewsItem, UserContract } from "../types";

const wait = <T,>(v: T, ms = 300) => new Promise<T>((res) => setTimeout(() => res(v), ms));
const notFound = <T,>(p: Promise<T>) => p.catch((e) => { if (e instanceof ApiError && e.status === 404) return undefined; throw e; });

export type DocQuery = { q?: string; kinds?: DocKind[]; field?: string; year?: string; status?: string; onlyNew?: boolean };
export type Quota = { left: number; limit: number; plan: string };
export type ServerUser = { id: number; name: string; email: string; role: "user" | "lawyer"; plan: "free" | "premium" | "business"; planExpires: string | null; trialUsed: boolean };
export type AuthResult = { token: string; user: ServerUser };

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

  /** Hỏi đáp. Trả thêm hạn mức do máy chủ tính khi backend đang bật. Lỗi 429 nghĩa là hết lượt. */
  ask: (question: string): Promise<Canned & { quota?: Quota }> =>
    withFallback(
      async () => {
        const r = await http<{ text: string; citations: Canned["citations"]; followUps: string[]; suggestLawyer: boolean; quota: Quota }>("/chat", { method: "POST", body: { question } });
        return { text: r.text, citations: r.citations, followUps: r.followUps, suggestLawyer: r.suggestLawyer, quota: r.quota };
      },
      () => wait(cannedAnswer(question), 900),
    ),

  login: (email: string, password: string): Promise<AuthResult | null> =>
    withFallback(async () => {
      const r = await http<AuthResult>("/auth/login", { method: "POST", body: { email, password } });
      setToken(r.token);
      return r;
    }, () => null),
  register: (name: string, email: string, password: string, role: "user" | "lawyer"): Promise<AuthResult | null> =>
    withFallback(async () => {
      const r = await http<AuthResult>("/auth/register", { method: "POST", body: { name, email, password, role } });
      setToken(r.token);
      return r;
    }, () => null),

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
