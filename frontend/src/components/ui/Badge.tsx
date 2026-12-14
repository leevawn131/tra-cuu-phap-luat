import type { ReactNode } from "react";

export default function Badge({ tone = "neutral", children }: { tone?: "neutral" | "brand" | "ok" | "warn" | "danger"; children: ReactNode }) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>;
}
