import { daysUntil } from "./format";
import type { Clause, UserContract } from "../types";

export function contractStatus(c: UserContract): { key: "active" | "soon" | "expired" | "terminated"; label: string; tone: "ok" | "warn" | "danger" | "neutral" } {
  if (c.terminated) return { key: "terminated", label: "Đã chấm dứt", tone: "neutral" };
  const d = daysUntil(c.endDate);
  if (d < 0) return { key: "expired", label: "Đã hết hạn", tone: "danger" };
  if (d <= 30) return { key: "soon", label: `Sắp hết hạn (còn ${d} ngày)`, tone: "warn" };
  return { key: "active", label: "Còn hạn", tone: "ok" };
}

/** Ghép các điều khoản thành một khối văn bản để chỉnh sửa hoặc tải về. */
export const clausesToText = (clauses: Clause[]) => clauses.map((c) => `${c.title}\n${c.text}`).join("\n\n");

/** Tách văn bản thành các điều khoản theo dòng bắt đầu bằng "Điều N". */
export function textToClauses(text: string, old: Clause[] = []): Clause[] {
  const out: Clause[] = [];
  let cur: Clause | null = null;
  for (const line of text.split(/\n/).map((l) => l.trim())) {
    if (!line) continue;
    if (/^Điều\s+\d+/i.test(line)) {
      const title = line.length > 90 ? line.slice(0, 85) + "…" : line;
      const prev = old.find((o) => o.title === title);
      cur = { id: prev?.id ?? `d${out.length + 1}`, title, text: "", tags: prev?.tags ?? [] };
      out.push(cur);
    } else if (cur) cur.text = `${cur.text} ${line}`.trim();
  }
  return out;
}

export function contractToTxt(c: UserContract): string {
  return [c.name.toUpperCase(), c.parties, `Hiệu lực: ${c.startDate} đến ${c.endDate}`, "", clausesToText(c.clauses), "", "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư."].join("\n");
}
