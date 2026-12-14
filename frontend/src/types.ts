export type DocKind = "Luật" | "Bộ luật" | "Nghị định" | "Thông tư" | "Nghị quyết";
export type DocStatus = "Còn hiệu lực" | "Hết hiệu lực" | "Chưa có hiệu lực";

export type LegalDoc = {
  id: string;
  title: string;
  kind: DocKind;
  number: string;
  issuer: string;
  year: number;
  effectiveDate: string; // ISO
  status: DocStatus;
  field: string;
  summary: string;
  outline: string[];
  isNew?: boolean;
  sample: boolean; // true: dữ liệu minh hoạ
};

export type NewsItem = { id: number; title: string; summary: string; category: string; date: string; body: string[] };

export type TemplateField = { key: string; label: string; placeholder: string; type?: "text" | "date" | "number" };
export type TemplateClause = { id: string; title: string; text: string; explain: string };
export type ContractTemplate = {
  id: string;
  name: string;
  kind: string;
  desc: string;
  icon: string;
  popular?: boolean;
  fields: TemplateField[];
  clauses: TemplateClause[];
};

/** Trích dẫn. Từ server: unitId, url (mở đúng điều), sourceUrl (nguồn gốc), excerpt (đoạn trích). */
export type Citation = { docId: string; label: string; note?: string | null; unitId?: string; url?: string; sourceUrl?: string; excerpt?: string };
export type ChatMessage = { id: string; role: "user" | "assistant"; text: string; citations?: Citation[]; followUps?: string[]; suggestLawyer?: boolean; notice?: string | null; sample?: boolean };

export type Clause = { id: string; title: string; text: string; tags: string[] };
export type Milestone = { id: string; label: string; date: string; kind: "payment" | "expire" | "renew" | "start"; done?: boolean };
export type UserContract = {
  id: string;
  name: string;
  kind: string;
  parties: string;
  startDate: string;
  endDate: string;
  renewNote: string;
  milestones: Milestone[];
  keyClauses: string[];
  clauses: Clause[];
  uncertain?: string[]; // trường trích xuất chưa chắc chắn
  notes?: string;
  terminated?: boolean; // đã chấm dứt hoặc thanh lý, không nhắc nữa
  sample?: boolean;
};

export type AlertItem = {
  id: string;
  title: string;
  docId: string;
  contractId: string;
  clauseId: string;
  clauseLabel: string;
  level: "Cao" | "Trung bình" | "Thấp";
  date: string;
  detail: string;
};

export type Lawyer = {
  id: string;
  name: string;
  fields: string[];
  area: string;
  years: number;
  rating: number;
  reviews: number;
  bio: string;
  ad?: boolean;
  sample: boolean;
};

export type ConsultMessage = { id: string; from: "user" | "lawyer"; text: string; at: string };
export type Consultation = {
  id: string;
  lawyerId: string;
  kind: "question" | "booking";
  topic: string;
  summary: string;
  when?: string; // ISO date-time của lịch hẹn
  status: "Đã gửi" | "Đã xác nhận" | "Đã trả lời";
  saved: boolean;
  priority?: boolean; // gói Doanh nghiệp được ưu tiên kết nối
  messages: ConsultMessage[];
  createdAt: string;
};

export type LawyerProfile = {
  name: string;
  field: string;
  area: string;
  years: string;
  bio: string;
  status: "Chờ duyệt" | "Đã duyệt";
  promo?: { id: "priority"; since: string; impressions: number };
};

export type TeamMember = { email: string; name: string; addedAt: string };
