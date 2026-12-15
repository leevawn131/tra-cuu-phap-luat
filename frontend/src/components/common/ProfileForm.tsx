import { useEffect, useState } from "react";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import TextField from "../ui/TextField";
import { api } from "../../api";
import { ApiError } from "../../api/client";
import { useApp } from "../../state/context";

type Form = { username: string; name: string; birthDate: string; phone: string };

/** Sửa hồ sơ: tên đăng nhập, họ và tên, ngày sinh, số điện thoại (lưu trên máy chủ). */
export default function ProfileForm() {
  const app = useApp();
  const [f, setF] = useState<Form | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    let live = true;
    api.me()
      .then((u) => { if (live) setF({ username: u.username ?? "", name: u.name, birthDate: u.birthDate ?? "", phone: u.phone ?? "" }); })
      .catch(() => { if (live) setLoadErr("Không tải được thông tin tài khoản. Hãy kiểm tra kết nối rồi tải lại trang."); });
    return () => { live = false; };
  }, []);

  if (loadErr) return <div className="ui-card"><p role="alert" style={{ margin: 0, color: "var(--c-danger)" }}>{loadErr}</p></div>;
  if (!f) return <div className="ui-card"><p className="muted" style={{ margin: 0 }}>Đang tải thông tin...</p></div>;

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const usernameErr = f.username && !/^[a-zA-Z0-9_.]{3,40}$/.test(f.username) ? "Từ 3 đến 40 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới" : "";
  const phoneErr = f.phone && !/^\+?\d{9,15}$/.test(f.phone.replace(/\s/g, "")) ? "Số điện thoại gồm 9 đến 15 chữ số" : "";
  const nameErr = !f.name.trim() ? "Hãy nhập họ và tên" : "";

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setErr("");
    if (usernameErr || phoneErr || nameErr) return;
    setBusy(true);
    api.updateProfile({ name: f.name.trim(), ...(f.username ? { username: f.username } : {}), birthDate: f.birthDate, phone: f.phone.replace(/\s/g, "") })
      .then((u) => { app.applyServerUser(u); setMsg("Đã lưu thông tin."); })
      .catch((x) => setErr(x instanceof ApiError ? x.message : "Chưa lưu được, hãy thử lại."))
      .finally(() => setBusy(false));
  };

  return (
    <form id="ho-so" className="ui-card stack settings-anchor" onSubmit={save} noValidate>
      <h2><Icon name="badge" /> Thông tin cá nhân</h2>
      <div className="form-grid">
        <TextField label="Tên đăng nhập" autoComplete="username" value={f.username} onChange={set("username")} error={usernameErr} />
        <TextField label="Họ và tên" autoComplete="name" value={f.name} onChange={set("name")} error={nameErr} />
        <TextField label="Ngày sinh" type="date" autoComplete="bday" value={f.birthDate} max={new Date().toISOString().slice(0, 10)} onChange={set("birthDate")} />
        <TextField label="Số điện thoại" type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={set("phone")} error={phoneErr} />
      </div>
      <p className="muted small" style={{ margin: 0 }}>Email đăng nhập: <strong>{app.user?.email}</strong>. Bạn có thể đăng nhập bằng email hoặc tên đăng nhập.</p>
      <div className="row"><Button type="submit" loading={busy}>Lưu thay đổi</Button></div>
      {msg && <p role="status" style={{ color: "var(--c-ok)", margin: 0 }}>{msg}</p>}
      {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}>{err}</p>}
    </form>
  );
}
