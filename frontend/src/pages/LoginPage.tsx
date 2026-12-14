import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import Icon from "../components/ui/Icon";
import { EMAIL_RE, loginAccount } from "../lib/auth";
import { useQueryParam } from "../hooks/useQueryParam";
import { useApp } from "../state/context";

export default function LoginPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [next] = useQueryParam("next");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [touched, setTouched] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const eErr = !EMAIL_RE.test(email) ? "Email chưa đúng định dạng" : "";
  const pErr = pw.length < 6 ? "Mật khẩu cần ít nhất 6 ký tự" : "";

  const done = (u: Parameters<typeof app.login>[0]) => { app.login(u); navigate(next || "/tai-khoan"); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setTouched(true); setErr("");
    if (eErr || pErr) return;
    setBusy(true);
    setTimeout(() => {
      const r = loginAccount(email, pw);
      setBusy(false);
      if (r.error || !r.user) setErr(r.error ?? "Không đăng nhập được."); else done(r.user);
    }, 600);
  };

  return (
    <main>
      <PageHead title="Đăng nhập" crumbs={[{ label: "Đăng nhập" }]} />
      <div className="container page-body">
        <form className="ui-card stack auth-card" onSubmit={submit} noValidate>
          <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={touched ? eErr : undefined} />
          <TextField label="Mật khẩu" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} error={touched ? pErr : undefined} />
          {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}><Icon name="error" size={18} /> {err}</p>}
          <Button type="submit" size="lg" loading={busy}>Đăng nhập</Button>
          <p className="muted small" style={{ margin: 0, textAlign: "center" }}>hoặc (mô phỏng, chưa kết nối thật)</p>
          <Button variant="secondary" icon="account_circle" onClick={() => done({ name: "Người dùng mạng xã hội (minh hoạ)", email: "social@demo.vn", role: "user" })}>Tiếp tục với Google</Button>
          <Button variant="secondary" icon="account_circle" onClick={() => done({ name: "Người dùng mạng xã hội (minh hoạ)", email: "social@demo.vn", role: "user" })}>Tiếp tục với Facebook</Button>
          <p style={{ margin: 0, textAlign: "center" }}>Chưa có tài khoản? <Link to="/dang-ky">Đăng ký</Link></p>
        </form>
      </div>
    </main>
  );
}
