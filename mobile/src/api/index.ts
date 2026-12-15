// Lớp truy cập dữ liệu cho mobile. Mặc định dùng dữ liệu mẫu (dùng chung với web).
// Muốn gọi backend: đặt EXPO_PUBLIC_API_URL (ví dụ http://192.168.1.10:8000) trong file .env của mobile; lỗi mạng thì tự quay về dữ liệu mẫu.
import { documents, docById } from "../shared/data/documents";
import { latestNews, newsById } from "../shared/data/news";
import { templates, templateById } from "../shared/data/templates";
import { lawyers, lawyerById } from "../shared/data/lawyers";
import { sampleAlerts } from "../shared/data/contracts";
import { cannedAnswer } from "../shared/data/chat";
import type { Canned } from "../shared/data/chat";
import { matches } from "../shared/lib/format";
import type { AlertItem, ContractTemplate, DocKind, LegalDoc, Lawyer, NewsItem } from "../shared/types";

export const API_URL: string = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export type DocQuery = { q?: string; kinds?: DocKind[]; field?: string; year?: string; status?: string; onlyNew?: boolean };

const wait = <T,>(v: T, ms = 300) => new Promise<T>((res) => setTimeout(() => res(v), ms));

async function remote<T>(path: string, body?: unknown, clientId = "mobile"): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", "X-Client-Id": clientId },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

async function tryApi<T>(path: string, local: () => T | Promise<T>, body?: unknown): Promise<T> {
  if (!API_URL) return local();
  try {
    return await remote<T>(path, body);
  } catch {
    return local();
  }
}

const q = (o: Record<string, string | boolean | undefined | string[]>) => {
  const u: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === "" || v === false) continue;
    (Array.isArray(v) ? v : [v]).forEach((x) => u.push(`${k}=${encodeURIComponent(String(x))}`));
  }
  return u.length ? `?${u.join("&")}` : "";
};

export const api = {
  searchDocuments: (f: DocQuery): Promise<LegalDoc[]> =>
    tryApi(`/documents${q({ q: f.q, kind: f.kinds, field: f.field, year: f.year, status: f.status, only_new: f.onlyNew })}`, () =>
      wait(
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
  getDocument: (id: string): Promise<LegalDoc | undefined> => tryApi(`/documents/${id}`, () => wait(docById(id))),
  listNews: (category?: string): Promise<NewsItem[]> =>
    tryApi(`/news${q({ category })}`, () => wait(latestNews.filter((n) => (category ? n.category === category : true)))),
  getNews: (id: number): Promise<NewsItem | undefined> => tryApi(`/news/${id}`, () => wait(newsById(id))),
  searchTemplates: (text: string, kind: string): Promise<ContractTemplate[]> =>
    tryApi(`/templates${q({ q: text, kind })}`, () =>
      wait(templates.filter((t) => (kind ? t.kind === kind : true)).filter((t) => (text ? matches(`${t.name} ${t.desc} ${t.kind}`, text) : true))),
    ),
  getTemplate: (id: string): Promise<ContractTemplate | undefined> => tryApi(`/templates/${id}`, () => wait(templateById(id))),
  listLawyers: (field: string, area: string): Promise<Lawyer[]> =>
    tryApi(`/lawyers${q({ field, area })}`, () =>
      wait(lawyers.filter((l) => (field ? l.fields.includes(field) : true)).filter((l) => (area ? l.area === area : true))),
    ),
  getLawyer: (id: string): Promise<Lawyer | undefined> => tryApi(`/lawyers/${id}`, () => wait(lawyerById(id))),
  listAlerts: (): Promise<AlertItem[]> => wait(sampleAlerts, 250),
  ask: (question: string): Promise<Canned> =>
    tryApi<Canned>("/chat", () => wait(cannedAnswer(question), 900), { question }),
};
