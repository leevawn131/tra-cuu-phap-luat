import { daysUntil } from "./format";
import type { UserContract } from "../types";

export function contractStatus(c: UserContract): { key: "active" | "soon" | "expired"; label: string; tone: "ok" | "warn" | "danger" } {
  const d = daysUntil(c.endDate);
  if (d < 0) return { key: "expired", label: "Đã hết hạn", tone: "danger" };
  if (d <= 30) return { key: "soon", label: `Sắp hết hạn (còn ${d} ngày)`, tone: "warn" };
  return { key: "active", label: "Còn hạn", tone: "ok" };
}

