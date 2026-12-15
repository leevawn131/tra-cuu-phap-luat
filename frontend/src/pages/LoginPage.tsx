import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import Icon from "../components/ui/Icon";
import { loginAccount, presetPlan } from "../lib/auth";
import { api } from "../api";
import { ApiError, DEMO } from "../api/client";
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
  const eErr = !email.trim() ? "Hãy nhập email hoặc tên đăng nhập" : "";
  const pErr = !pw ? "Hãy nhập mật khẩu" : "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setTouched(true); setErr("");
    if (eErr || pErr) return;
    setBusy(true);
    void (async () => {
      try {
        const r = await api.login(email.trim(), pw);
        if (r) {
          app.applyServerUser(r.user);
          const list = await api.listContracts();
          if (list) app.setContracts(list);
          navigate(next || "/tai-khoan");
          return;
        }
        if (!DEMO) { setErr("Không kết nối được máy chủ. Vui lòng thử lại sau."); return; }
        const l = loginAccount(email.trim(), pw); // chỉ chế độ demo: đăng nhập mô phỏng
        if (l.error || !l.user) setErr(l.error ?? "Không đăng nhập được.");
        else { app.login(l.user, presetPlan(email.trim()) ?? undefined); navigate(next || "/tai-khoan"); }
      } catch (e) {
        setErr(e instanceof ApiError ? e.message : "Không đăng nhập được.");
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <main>
      <PageHead title="Đăng nhập" crumbs={[{ label: "Đăng nhập" }]} />
      <div className="container page-body">
        <form className="ui-card stack auth-card" onSubmit={submit} noValidate>
          {DEMO && <p className="notice" style={{ margin: 0 }}><Icon name="info" /> Đang ở chế độ demo: đăng nhập mô phỏng, dữ liệu mẫu.</p>}
          <TextField label="Email hoặc tên đăng nhập" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} error={touched ? eErr : undefined} />
          <TextField label="Mật khẩu" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} error={touched ? pErr : undefined} />
          {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}><Icon name="error" size={18} /> {err}</p>}
          <Button type="submit" size="lg" loading={busy}>Đăng nhập</Button>
          <p style={{ margin: 0, textAlign: "center" }}><Link to="/quen-mat-khau">Quên mật khẩu?</Link></p>
          <p style={{ margin: 0, textAlign: "center" }}>Chưa có tài khoản? <Link to="/dang-ky">Đăng ký</Link></p>
        </form>
      </div>
    </main>
  );
}
