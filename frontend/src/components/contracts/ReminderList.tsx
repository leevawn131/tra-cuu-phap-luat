import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { fmtDate } from "../../lib/format";
import { useApp } from "../../state/context";
import type { Reminder } from "../../lib/reminders";

const label = (r: Reminder) => (r.level === "overdue" ? `Quá hạn ${-r.daysLeft} ngày` : r.level === "today" ? "Hôm nay" : r.daysLeft === 1 ? "Ngày mai" : `Còn ${r.daysLeft} ngày`);
const tone = (r: Reminder) => (r.level === "overdue" || r.level === "today" ? "danger" : r.level === "due" ? "warn" : "neutral");

/** Danh sách mốc sắp đến hạn theo cài đặt nhắc. */
export default function ReminderList({ items }: { items: Reminder[] }) {
  const app = useApp();
  return (
    <ul className="stack-sm" style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {items.map((r) => (
        <li key={r.key} className={`notice ${r.level === "soon" ? "" : "is-unread"}`}>
          <Icon name={r.level === "overdue" ? "event_busy" : "alarm"} size={28} />
          <div className="notice-body">
            <div className="row"><Badge tone={tone(r)}>{label(r)}</Badge><span className="muted small">{fmtDate(r.milestone.date)}</span></div>
            <h3>{r.milestone.label}</h3>
            <p className="muted small" style={{ margin: 0 }}>Hợp đồng: <Link to={`/hop-dong-cua-toi/${r.contractId}`}>{r.contractName}</Link></p>
            <div className="row">
              <Link className="ui-btn ui-btn--secondary" to={`/hop-dong-cua-toi/${r.contractId}`}>Xem hợp đồng</Link>
              <Button variant="ghost" icon="task_alt" onClick={() => {
                const c = app.contracts.find((x) => x.id === r.contractId);
                if (c) app.updateContract(c.id, { milestones: c.milestones.map((m) => (m.id === r.milestone.id ? { ...m, done: true } : m)) });
              }}>Đánh dấu đã xử lý</Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
