import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import { EMAIL_RE, registerAccount } from "../lib/auth";
import { api } from "../api";
import { ApiError, DEMO } from "../api/client";
import { useQueryParam } from "../hooks/useQueryParam";
import { REFERRAL_BONUS_DAYS, TRIAL_DAYS } from "../config/plans";
import { useApp } from "../state/context";
import type { Role } from "../state/context";

export default function RegisterPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [roleParam] = useQueryParam("role");
  const [role, setRole] = useState<Role>(roleParam === "lawyer" ? "lawyer" : "user");
  const [f, setF] = useState({ name: "", email: "", pw: "", ref: "" });
  const [trial, setTrial] = useState(true);
  const [terms, setTerms] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const errs = {
    name: !f.name.trim() ? "Hãy nhập họ tên" : "",
    email: !EMAIL_RE.test(f.email) ? "Email chưa đúng định dạng" : "",
    pw: f.pw.length < 8 ? "Mật khẩu cần ít nhất 8 ký tự" : "",
    terms: !terms ? "Bạn cần đồng ý Điều khoản sử dụng và Chính sách bảo mật" : "",
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true); setErr("");
    void (async () => {
      try {
        const r = await api.register(f.name.trim(), f.email, f.pw, role, terms, aiConsent);
        if (r) app.applyServerUser(r.user);
        else if (DEMO) app.login(registerAccount(f.name.trim(), f.email, f.pw, role));
        else { setErr("Không kết nối được máy chủ. Vui lòng thử lại sau."); setBusy(false); return; }
        if (role === "user" && trial) app.startTrial(f.ref.trim().length >= 4 ? REFERRAL_BONUS_DAYS : 0);
        navigate(role === "lawyer" ? "/ho-tro/danh-cho-luat-su" : "/tai-khoan?moi=1");
      } catch (e) {
        setErr(e instanceof ApiError ? e.message : "Không đăng ký được.");
        setBusy(false);
      }
    })();
  };

  return (
    <main>
      <PageHead title="Đăng ký" desc="Tạo tài khoản và bắt đầu với gói Free." crumbs={[{ label: "Đăng ký" }]} />
      <div className="container page-body">
        <form className="ui-card stack auth-card" onSubmit={submit} noValidate>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="small"><strong>Bạn đăng ký với vai trò</strong></legend>
            <div className="role-pick">
              <label><input type="radio" name="role" checked={role === "user"} onChange={() => setRole("user")} /> Người dùng</label>
              <label><input type="radio" name="role" checked={role === "lawyer"} onChange={() => setRole("lawyer")} /> Luật sư</label>
            </div>
          </fieldset>
          <TextField label="Họ tên" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} error={touched ? errs.name : undefined} />
          <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} error={touched ? errs.email : undefined} />
          <TextField label="Mật khẩu (ít nhất 8 ký tự)" type="password" autoComplete="new-password" value={f.pw} onChange={(e) => set("pw", e.target.value)} error={touched ? errs.pw : undefined} />
          {role === "user" && (
            <>
              <TextField label="Mã giới thiệu (không bắt buộc)" value={f.ref} onChange={(e) => set("ref", e.target.value)} hint={`Có mã giới thiệu: được thêm ${REFERRAL_BONUS_DAYS} ngày Premium.`} />
              <label className="toggle-row"><span>Dùng thử Premium {TRIAL_DAYS} ngày (không tự thu phí)</span><input type="checkbox" checked={trial} onChange={(e) => setTrial(e.target.checked)} /></label>
            </>
          )}
          <label className="toggle-row"><span>Tôi đồng ý <Link to="/dieu-khoan-su-dung" target="_blank">Điều khoản sử dụng</Link> và <Link to="/chinh-sach-bao-mat" target="_blank">Chính sách bảo mật</Link> (bắt buộc)</span>
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={touched && !!errs.terms} /></label>
          {touched && errs.terms && <p role="alert" className="small" style={{ color: "var(--c-danger)", margin: 0 }}>{errs.terms}</p>}
          <label className="toggle-row"><span>Tôi đồng ý cho VNeLaw gửi nội dung hợp đồng tôi tải lên tới nhà cung cấp AI (Groq) để tóm tắt và trích xuất. Có thể đổi trong trang Tài khoản.</span>
            <input type="checkbox" checked={aiConsent} onChange={(e) => setAiConsent(e.target.checked)} /></label>
          {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}>{err}</p>}
          <Button type="submit" size="lg" loading={busy}>Tạo tài khoản</Button>
          <p style={{ margin: 0, textAlign: "center" }}>Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link></p>
        </form>
      </div>
    </main>
  );
}
