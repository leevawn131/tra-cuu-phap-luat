import { addDays, todayISO } from "./format";
import type { Clause, Milestone, UserContract } from "../types";

export type Extracted = Pick<UserContract, "name" | "kind" | "parties" | "startDate" | "endDate" | "renewNote" | "keyClauses" | "clauses" | "milestones"> & {
  uncertain: string[];
};

const KINDS: [RegExp, string][] = [
  [/thuê nhà|cho thuê|bên thuê/i, "Thuê nhà"], [/lao động|người sử dụng lao động|tiền lương/i, "Lao động"],
  [/mua bán|bên bán|bên mua/i, "Mua bán"], [/dịch vụ|bên cung cấp/i, "Dịch vụ"], [/vay|cho vay/i, "Vay tài sản"],
];

/** Chuyển ngày dd/mm/yyyy trong văn bản thành ISO. */
function findDates(t: string): string[] {
  const out: string[] = [];
  for (const m of t.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b/g)) {
    const iso = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    if (!Number.isNaN(Date.parse(iso))) out.push(iso);
  }
  return out;
}

/**
 * Trích xuất thông tin hợp đồng từ văn bản (quy tắc đơn giản, không dùng AI thật).
 * Trường nào đoán được thì điền, trường nào không chắc thì đưa vào `uncertain` để người dùng kiểm tra.
 */
export function extractContract(text: string, fileName = "Hợp đồng"): Extracted {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const clauses: Clause[] = [];
  let cur: Clause | null = null;
  for (const l of lines) {
    const h = l.match(/^(Điều\s+\d+[.:]?\s*.*)$/i);
    if (h) {
      const [title, ...rest] = l.split(/(?<=^Điều\s+\d+[.:])\s+/i);
      cur = { id: `d${clauses.length + 1}`, title: title.length < 90 ? title : title.slice(0, 80) + "…", text: rest.join(" "), tags: [] };
      clauses.push(cur);
    } else if (cur) cur.text = `${cur.text} ${l}`.trim();
  }
  const dates = findDates(text);
  const uncertain: string[] = [];
  const today = todayISO();
  let startDate = dates[0] ?? "";
  if (!startDate) { startDate = today; uncertain.push("startDate"); }
  let endDate = dates.length > 1 ? dates[dates.length - 1] : "";
  const mt = text.match(/thời hạn(?: thuê| hợp đồng)?\s*(?:là)?\s*(\d{1,3})\s*(tháng|năm)/i);
  if (!endDate && mt) endDate = addDays(startDate, Number(mt[1]) * (mt[2].toLowerCase() === "năm" ? 365 : 30));
  if (!endDate) { endDate = addDays(startDate, 365); uncertain.push("endDate"); }
  const a = text.match(/Bên A[^:\n]*[:-]\s*([^\n|]+)/i)?.[1]?.trim();
  const b = text.match(/Bên B[^:\n]*[:-]\s*([^\n|]+)/i)?.[1]?.trim();
  let parties = a || b ? `Bên A: ${a ?? "[chưa rõ]"} | Bên B: ${b ?? "[chưa rõ]"}` : "Bên A: [chưa chắc chắn] | Bên B: [chưa chắc chắn]";
  if (!a || !b) uncertain.push("parties");
  const kind = KINDS.find(([re]) => re.test(text))?.[1] ?? "Khác";
  const payDay = text.match(/ngày\s+(\d{1,2})\s+(?:hằng|hàng|mỗi)\s+tháng/i);
  const milestones: Milestone[] = [{ id: "m1", label: "Ngày bắt đầu", date: startDate, kind: "start" }];
  if (payDay) {
    const d = new Date(); d.setDate(Number(payDay[1])); if (d.toISOString().slice(0, 10) < today) d.setMonth(d.getMonth() + 1);
    milestones.push({ id: "m2", label: `Hạn đóng tiền (ngày ${payDay[1]} hằng tháng)`, date: d.toISOString().slice(0, 10), kind: "payment" });
  }
  const notice = text.match(/trước\s+(\d{1,3})\s+ngày/i);
  let renewNote = "";
  if (/gia hạn/i.test(text)) {
    renewNote = notice ? `Thông báo trước ${notice[1]} ngày` : "Có điều khoản gia hạn";
    if (notice) milestones.push({ id: "m3", label: "Hạn thông báo gia hạn hoặc chấm dứt", date: addDays(endDate, -Number(notice[1])), kind: "renew" });
  }
  milestones.push({ id: "m4", label: "Ngày hết hạn", date: endDate, kind: "expire" });
  const key = clauses.filter((c) => /(chấm dứt|gia hạn|đặt cọc|phạt|bồi thường|bảo hành)/i.test(c.title + c.text)).map((c) => c.title.replace(/^Điều\s+\d+[.:]?\s*/i, "")).slice(0, 5);
  if (parties.length > 200) parties = parties.slice(0, 200);
  return { name: fileName.replace(/\.[^.]+$/, ""), kind, parties, startDate, endDate, renewNote, keyClauses: key.length ? key : ["Chưa phát hiện điều khoản nổi bật"], clauses, milestones, uncertain };
}
