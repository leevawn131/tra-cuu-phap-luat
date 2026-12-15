import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import Modal from "../ui/Modal";
import TextField from "../ui/TextField";
import Badge from "../ui/Badge";
import { api } from "../../api";
import { ApiError, DEMO } from "../../api/client";
import { useApp } from "../../state/context";

/** Bảo mật và dữ liệu cá nhân: xác thực email, đổi mật khẩu, đồng ý xử lý AI, xuất dữ liệu, xoá tài khoản. */
export default function SecuritySection() {
  const app = useApp();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pw, setPw] = useState({ cur: "", next: "" });
  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [busy, setBusy] = useState("");
  if (DEMO || !app.user) return null;
  const u = app.user;
  const act = (key: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(key); setErr(""); setMsg("");
    fn().then(() => setMsg(ok)).catch((e) => setErr(e instanceof ApiError ? e.message : "Thao tác chưa thành công.")).finally(() => setBusy(""));
  };
  const exportData = () => act("export", async () => {
    const data = await api.exportData();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "vnelaw-du-lieu-cua-toi.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }, "Đã tải tệp dữ liệu của bạn.");

  return (
    <div id="bao-mat" className="ui-card stack settings-anchor">
      <h2><Icon name="shield" /> Bảo mật và dữ liệu cá nhân</h2>
      <div className="toggle-row">
        <span><strong>Email</strong> {u.emailVerified ? <Badge tone="ok">Đã xác thực</Badge> : <Badge tone="warn">Chưa xác thực</Badge>}<br /><span className="muted small">Cần xác thực để nhận email nhắc hạn và cảnh báo luật mới.</span></span>
        {!u.emailVerified && <Button variant="secondary" loading={busy === "verify"} onClick={() => act("verify", api.resendVerify, "Đã gửi lại email xác thực.")}>Gửi lại email</Button>}
      </div>
      <div className="toggle-row">
        <span><strong>Cho phép xử lý hợp đồng bằng AI (Groq)</strong><br /><span className="muted small">Cần bật để tải và trích xuất hợp đồng. Xem Chính sách bảo mật.</span></span>
        <input type="checkbox" checked={!!u.aiConsent} onChange={(e) => act("consent", async () => app.applyServerUser(await api.setConsent(e.target.checked)), "Đã lưu lựa chọn.")} />
      </div>
      <form className="form-grid" onSubmit={(e) => { e.preventDefault(); if (pw.next.length < 8) { setErr("Mật khẩu mới cần ít nhất 8 ký tự"); return; } act("pw", () => api.changePassword(pw.cur, pw.next), "Đã đổi mật khẩu. Các phiên đăng nhập khác đã bị đăng xuất."); setPw({ cur: "", next: "" }); }}>
        <TextField label="Mật khẩu hiện tại" type="password" autoComplete="current-password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} />
        <TextField label="Mật khẩu mới (ít nhất 8 ký tự)" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <div className="full"><Button type="submit" variant="secondary" loading={busy === "pw"} disabled={!pw.cur || !pw.next}>Đổi mật khẩu</Button></div>
      </form>
      <div className="row">
        <Button variant="secondary" icon="download" loading={busy === "export"} onClick={exportData}>Xuất dữ liệu của tôi (JSON)</Button>
        <Button variant="danger" icon="delete_forever" onClick={() => setDelOpen(true)}>Xoá tài khoản</Button>
      </div>
      {msg && <p role="status" style={{ color: "var(--c-ok)", margin: 0 }}>{msg}</p>}
      {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}>{err}</p>}
      <Modal open={delOpen} title="Xoá tài khoản" onClose={() => setDelOpen(false)}>
        <div className="stack">
          <p style={{ margin: 0 }}>Toàn bộ hợp đồng, thông báo và lịch tư vấn sẽ bị xoá vĩnh viễn, không khôi phục được. Nhập mật khẩu để xác nhận.</p>
          <TextField label="Mật khẩu" type="password" value={delPw} onChange={(e) => setDelPw(e.target.value)} />
          <div className="row"><Button variant="ghost" onClick={() => setDelOpen(false)}>Huỷ</Button><span className="spacer" />
            <Button variant="danger" loading={busy === "del"} disabled={!delPw} onClick={() => act("del", async () => { await api.deleteAccount(delPw); app.logout(); navigate("/"); }, "Đã xoá tài khoản.")}>Xoá vĩnh viễn</Button></div>
        </div>
      </Modal>
    </div>
  );
}
