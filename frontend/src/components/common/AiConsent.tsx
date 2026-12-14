import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { api } from "../../api";
import { ApiError, DEMO } from "../../api/client";
import { useApp } from "../../state/context";

/** Xin đồng ý gửi nội dung hợp đồng sang nhà cung cấp AI (Groq) trước khi tải lên. Ẩn khi đã đồng ý hoặc ở chế độ demo. */
export default function AiConsent() {
  const app = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (DEMO || !app.user || app.user.aiConsent) return null;
  const agree = () => {
    setBusy(true); setErr("");
    api.setConsent(true).then((u) => app.applyServerUser(u)).catch((e) => setErr(e instanceof ApiError ? e.message : "Không lưu được.")).finally(() => setBusy(false));
  };
  return (
    <div className="notice stack-sm" role="region" aria-label="Đồng ý xử lý bằng AI">
      <p style={{ margin: 0 }}><Icon name="privacy_tip" /> Để đọc và trích xuất hợp đồng, nội dung bạn tải lên sẽ được gửi tới nhà cung cấp AI (Groq) để xử lý. Xem <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>.</p>
      <div><Button onClick={agree} loading={busy}>Tôi đồng ý</Button></div>
      {err && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}>{err}</p>}
    </div>
  );
}
