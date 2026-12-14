import { useApp } from "../../state/context";
import Icon from "../ui/Icon";
import Chip from "../ui/Chip";

const OPTIONS = [30, 14, 7, 3, 1];

export default function ReminderSettings() {
  const app = useApp();
  const { days, email } = app.reminders;
  const toggle = (d: number) => {
    const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort((a, b) => b - a);
    app.setReminders({ days: next, email });
  };
  return (
    <div className="ui-card stack-sm">
      <h2><Icon name="notifications" /> Cài đặt nhắc hạn</h2>
      <p className="muted small" style={{ margin: 0 }}>Nhắc khi mốc thời gian còn bao nhiêu ngày. Mặc định trước 7 ngày và 1 ngày.</p>
      <div className="chips-row" role="group" aria-label="Số ngày nhắc trước">
        {OPTIONS.map((d) => <Chip key={d} active={days.includes(d)} onClick={() => toggle(d)}>Trước {d} ngày</Chip>)}
      </div>
      {days.length === 0 && <p className="small" style={{ color: "var(--c-danger)", margin: 0 }}>Bạn chưa chọn mốc nhắc nào, hệ thống sẽ không nhắc trước hạn.</p>}
      <label className="toggle-row">
        <span><strong>Gửi thêm qua email</strong><br /><span className="muted small">Dữ liệu minh hoạ, chưa gửi email thật</span></span>
        <input type="checkbox" checked={email} onChange={(e) => app.setReminders({ days, email: e.target.checked })} />
      </label>
    </div>
  );
}
