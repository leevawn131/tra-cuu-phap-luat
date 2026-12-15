import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import Icon from "../components/ui/Icon";
import { EMAIL_RE } from "../lib/auth";
import { api } from "../api";
import { ApiError } from "../api/client";
import { useAsync } from "../hooks/useAsync";
import { useQueryParam } from "../hooks/useQueryParam";
import { useApp } from "../state/context";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"form" | "sending" | "sent">("form");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) { setErr("Email chưa đúng định dạng"); return; }
    setErr(""); setState("sending");
    api.forgotPassword(email).then(() => setState("sent")).catch((x) => { setErr(x instanceof ApiError ? x.message : "Không gửi được yêu cầu."); setState("form"); });
  };
  return (
    <main><PageHead title="Quên mật khẩu" crumbs={[{ label: "Đăng nhập", to: "/dang-nhap" }, { label: "Quên mật khẩu" }]} />
      <div className="container page-body">
        {state === "sent" ? (
          <div className="ui-card stack auth-card" role="status"><h2><Icon name="mark_email_read" /> Kiểm tra email của bạn</h2>
            <p style={{ margin: 0 }}>Nếu email đã đăng ký, chúng tôi vừa gửi đường dẫn đặt lại mật khẩu (hiệu lực 1 giờ).</p><Link to="/dang-nhap">Về đăng nhập</Link></div>
        ) : (
          <form className="ui-card stack auth-card" onSubmit={submit} noValidate>
            <TextField label="Email đã đăng ký" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={err || undefined} />
            <Button type="submit" loading={state === "sending"}>Gửi đường dẫn đặt lại</Button>
          </form>
        )}
      </div></main>
  );
}

export function ResetPasswordPage() {
  const [token] = useQueryParam("token");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [state, setState] = useState<"form" | "saving" | "done">("form");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) { setErr("Mật khẩu cần ít nhất 8 ký tự"); return; }
    if (pw !== pw2) { setErr("Hai mật khẩu chưa khớp"); return; }
    setErr(""); setState("saving");
    api.resetPassword(token, pw).then(() => setState("done")).catch((x) => { setErr(x instanceof ApiError ? x.message : "Không đặt lại được."); setState("form"); });
  };
  return (
    <main><PageHead title="Đặt lại mật khẩu" crumbs={[{ label: "Đặt lại mật khẩu" }]} />
      <div className="container page-body">
        {!token ? <p className="notice">Đường dẫn không hợp lệ.</p> : state === "done" ? (
          <div className="ui-card stack auth-card" role="status"><h2>Đã đặt lại mật khẩu</h2><Link className="ui-btn ui-btn--primary" to="/dang-nhap">Đăng nhập</Link></div>
        ) : (
          <form className="ui-card stack auth-card" onSubmit={submit} noValidate>
            <TextField label="Mật khẩu mới (ít nhất 8 ký tự)" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            <TextField label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} error={err || undefined} />
            <Button type="submit" loading={state === "saving"}>Đặt lại mật khẩu</Button>
          </form>
        )}
      </div></main>
  );
}

export function VerifyEmailPage() {
  const app = useApp();
  const [token] = useQueryParam("token");
  const { data, loading, error } = useAsync(() => api.verifyEmail(token), token);
  const { applyServerUser, user } = app;
  useEffect(() => {
    if (data && user && !user.emailVerified) applyServerUser(data);
  }, [data, user, applyServerUser]);
  return (
    <main><PageHead title="Xác thực email" crumbs={[{ label: "Xác thực email" }]} />
      <div className="container page-body"><div className="ui-card stack auth-card" role="status">
        {loading ? <p>Đang xác thực...</p> : error || !data ? <><h2>Không xác thực được</h2><p style={{ margin: 0 }}>Đường dẫn không hợp lệ hoặc đã hết hạn. Bạn có thể gửi lại từ trang Tài khoản.</p></>
          : <><h2><Icon name="verified" /> Email đã được xác thực</h2><Link className="ui-btn ui-btn--primary" to="/tai-khoan">Về tài khoản</Link></>}
      </div></div></main>
  );
}
