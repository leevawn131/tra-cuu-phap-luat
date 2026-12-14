// Lớp truy cập dữ liệu. Giai đoạn web: dùng dữ liệu mẫu. Giai đoạn B sẽ thêm gọi backend và tự quay về dữ liệu mẫu khi lỗi.
import { documents, docById } from "../data/documents";
import { latestNews, newsById } from "../data/news";
import { templates, templateById } from "../data/templates";
import { lawyers, lawyerById } from "../data/lawyers";
import { sampleAlerts } from "../data/contracts";
import { cannedAnswer } from "../data/chat";
import type { Canned } from "../data/chat";
import { matches } from "../lib/format";
import type { AlertItem, ContractTemplate, DocKind, LegalDoc, Lawyer, NewsItem } from "../types";

const wait = <T,>(v: T, ms = 350) => new Promise<T>((res) => setTimeout(() => res(v), ms));

export type DocQuery = { q?: string; kinds?: DocKind[]; field?: string; year?: string; status?: string; onlyNew?: boolean };

export const api = {
  searchDocuments: (f: DocQuery): Promise<LegalDoc[]> =>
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
  getDocument: (id: string): Promise<LegalDoc | undefined> => wait(docById(id)),
  listNews: (category?: string, q?: string): Promise<NewsItem[]> =>
    wait(latestNews.filter((n) => (category ? n.category === category : true)).filter((n) => (q ? matches(`${n.title} ${n.summary}`, q) : true))),
  getNews: (id: number): Promise<NewsItem | undefined> => wait(newsById(id)),
  searchTemplates: (q: string, kind: string): Promise<ContractTemplate[]> =>
    wait(templates.filter((t) => (kind ? t.kind === kind : true)).filter((t) => (q ? matches(`${t.name} ${t.desc} ${t.kind}`, q) : true))),
  getTemplate: (id: string): Promise<ContractTemplate | undefined> => wait(templateById(id)),
  listLawyers: (field: string, area: string): Promise<Lawyer[]> =>
    wait(lawyers.filter((l) => (field ? l.fields.includes(field) : true)).filter((l) => (area ? l.area === area : true))),
  getLawyer: (id: string): Promise<Lawyer | undefined> => wait(lawyerById(id)),
  listAlerts: (): Promise<AlertItem[]> => wait(sampleAlerts, 250),
  ask: (question: string): Promise<Canned> => wait(cannedAnswer(question), 900),
};
