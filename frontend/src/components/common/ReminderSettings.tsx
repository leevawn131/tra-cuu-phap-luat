import { useApp } from "../../state/context";
import Icon from "../ui/Icon";

export default function ReminderSettings() {
  const app = useApp();
  const r = app.reminders;
  const row = (key: keyof typeof r, label: string, hint: string) => (
    <label className="toggle-row">
      <span><strong>{label}</strong><br /><span className="muted small">{hint}</span></span>
      <input type="checkbox" checked={r[key]} onChange={(e) => app.setReminders({ ...r, [key]: e.target.checked })} />
    </label>
  );
  return (
    <div className="ui-card stack-sm">
      <h2><Icon name="notifications" /> Cài đặt nhắc hạn</h2>
      {row("d7", "Nhắc trước 7 ngày", "Mặc định bật")}
      {row("d1", "Nhắc trước 1 ngày", "Mặc định bật")}
      {row("email", "Gửi thêm qua email", "Dữ liệu minh hoạ, chưa gửi email thật")}
    </div>
  );
}
