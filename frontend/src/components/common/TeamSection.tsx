import { useState } from "react";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import TextField from "../ui/TextField";
import Badge from "../ui/Badge";
import { BUSINESS_MAX_MEMBERS, BUSINESS_VOLUME_DISCOUNT } from "../../config/plans";
import { EMAIL_RE } from "../../lib/auth";
import { fmtDate, todayISO } from "../../lib/format";
import { useApp } from "../../state/context";

/** Quản lý thành viên trong một đơn vị (gói Doanh nghiệp). */
export default function TeamSection() {
  const app = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const seats = app.team.length + 1;
  const full = seats >= BUSINESS_MAX_MEMBERS;
  const errs = {
    name: !name.trim() ? "Hãy nhập họ tên" : "",
    email: !EMAIL_RE.test(email) ? "Email chưa đúng định dạng" : app.team.some((m) => m.email === email.toLowerCase()) ? "Email này đã được thêm" : "",
  };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (errs.name || errs.email || full) return;
    app.addMember({ name: name.trim(), email: email.toLowerCase(), addedAt: todayISO() });
    setName(""); setEmail(""); setTouched(false);
  };
  return (
    <div className="ui-card stack">
      <h2><Icon name="groups" /> Thành viên trong đơn vị</h2>
      <p className="muted small" style={{ margin: 0 }}>
        Gói Doanh nghiệp cho nhiều tài khoản trong một đơn vị. Đang dùng {seats}/{BUSINESS_MAX_MEMBERS} tài khoản. Từ {BUSINESS_VOLUME_DISCOUNT.minAccounts} tài khoản được giá ưu đãi theo số lượng <strong>(dự kiến)</strong>
        {seats >= BUSINESS_VOLUME_DISCOUNT.minAccounts && <> <Badge tone="ok">Đủ điều kiện ưu đãi</Badge></>}.
      </p>
      <ul className="stack-sm" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        <li className="toggle-row"><span><strong>{app.user?.name}</strong> <Badge tone="brand">Quản trị</Badge><br /><span className="muted small">{app.user?.email}</span></span></li>
        {app.team.map((m) => (
          <li key={m.email} className="toggle-row">
            <span><strong>{m.name}</strong><br /><span className="muted small">{m.email} | thêm ngày {fmtDate(m.addedAt)}</span></span>
            <Button variant="ghost" icon="person_remove" aria-label={`Xoá ${m.name}`} onClick={() => app.removeMember(m.email)} />
          </li>
        ))}
      </ul>
      <form className="form-grid" onSubmit={add} noValidate>
        <TextField label="Họ tên thành viên" value={name} onChange={(e) => setName(e.target.value)} error={touched ? errs.name : undefined} />
        <TextField label="Email thành viên" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={touched ? errs.email : undefined} />
        <div className="full row"><Button type="submit" icon="person_add" disabled={full}>Thêm thành viên</Button>{full && <span className="small muted">Đã đạt số tài khoản tối đa của bản demo.</span>}</div>
      </form>
      <p className="muted small" style={{ margin: 0 }}>Bản demo: thành viên chỉ được ghi nhận trong danh sách, chưa gửi lời mời thật. Gói Doanh nghiệp được ưu tiên kết nối luật sư.</p>
    </div>
  );
}
