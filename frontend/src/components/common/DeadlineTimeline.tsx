import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import { daysUntil, fmtDate } from "../../lib/format";
import type { Milestone } from "../../types";

const icons: Record<Milestone["kind"], string> = { start: "flag", payment: "payments", expire: "event_busy", renew: "autorenew" };

export default function DeadlineTimeline({ milestones }: { milestones: Milestone[] }) {
  const sorted = [...milestones].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <ol className="timeline">
      {sorted.map((m) => {
        const d = daysUntil(m.date);
        const tone = d < 0 ? "neutral" : d <= 7 ? "danger" : d <= 30 ? "warn" : "ok";
        const text = d < 0 ? "Đã qua" : d === 0 ? "Hôm nay" : `Còn ${d} ngày`;
        return (
          <li key={m.id} className={d < 0 ? "is-past" : ""}>
            <span className="timeline-dot"><Icon name={icons[m.kind]} size={20} /></span>
            <div>
              <strong>{m.label}</strong>
              <div className="row"><span className="muted small">{fmtDate(m.date)}</span><Badge tone={tone}>{text}</Badge></div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
