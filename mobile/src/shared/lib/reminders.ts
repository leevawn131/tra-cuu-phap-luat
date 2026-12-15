import { daysUntil } from "./format";
import type { Milestone, UserContract } from "../types";

export type Reminder = {
  key: string;
  contractId: string;
  contractName: string;
  milestone: Milestone;
  daysLeft: number;
  /** "today": hôm nay; "due": trong ngưỡng nhắc; "soon": gần nhưng chưa đến ngưỡng; "overdue": đã quá hạn chưa xử lý */
  level: "overdue" | "today" | "due" | "soon";
};

/** Các mốc cần nhắc theo cài đặt (mặc định trước 7 ngày và 1 ngày). Mốc "Ngày bắt đầu" và mốc đã xử lý không nhắc. */
export function computeReminders(contracts: UserContract[], days: number[], windowDays = 30): Reminder[] {
  const max = Math.max(...days, 0);
  const out: Reminder[] = [];
  for (const c of contracts) {
    if (c.terminated) continue;
    for (const m of c.milestones) {
      if (m.done || m.kind === "start") continue;
      const d = daysUntil(m.date);
      let level: Reminder["level"] | null = null;
      if (d < 0) level = d >= -windowDays ? "overdue" : null;
      else if (d === 0) level = "today";
      else if (d <= max) level = "due";
      else if (d <= windowDays) level = "soon";
      if (level) out.push({ key: `${c.id}:${m.id}`, contractId: c.id, contractName: c.name, milestone: m, daysLeft: d, level });
    }
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft);
}

/** Số nhắc cần chú ý ngay (quá hạn, hôm nay, hoặc trong ngưỡng nhắc). */
export const urgentCount = (r: Reminder[]) => r.filter((x) => x.level !== "soon").length;

export const MILESTONE_KINDS: { value: Milestone["kind"]; label: string }[] = [
  { value: "payment", label: "Hạn đóng tiền" },
  { value: "renew", label: "Hạn gia hạn hoặc thông báo" },
  { value: "expire", label: "Ngày hết hạn" },
  { value: "start", label: "Ngày bắt đầu" },
];
