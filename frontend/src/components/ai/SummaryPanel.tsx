import { useRef, useState } from "react";
import Button from "../ui/Button";
import TextArea from "../ui/TextArea";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import UpgradePrompt from "../common/UpgradePrompt";
import Disclaimer from "../common/Disclaimer";
import QuotaBar from "./QuotaBar";
import { summarize, sampleText } from "../../lib/summarize";
import type { Summary } from "../../lib/summarize";
import { canUse } from "../../config/plans";
import { useApp } from "../../state/context";

const OK_EXT = /\.(pdf|docx?|jpe?g|png)$/i;
const MAX_MB = 10;

export default function SummaryPanel() {
  const app = useApp();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Summary | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const canUpload = canUse(app.plan, "summarizeUpload");

  const run = (source: string, label: string, delay = 1000) => {
    if (!app.consumeQuestion()) { setError("Bạn đã hết lượt hôm nay. Hãy quay lại vào ngày mai hoặc nâng cấp gói."); return; }
    setError(""); setResult(null); setBusy(true); setNote(label);
    setTimeout(() => { setResult(summarize(source)); setBusy(false); }, delay);
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!OK_EXT.test(f.name)) { setError("Định dạng không được hỗ trợ. Hãy chọn tệp PDF, Word hoặc ảnh (JPG, PNG)."); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setError(`Tài liệu quá dài (hơn ${MAX_MB} MB). Hãy chọn tệp nhỏ hơn hoặc dán một phần nội dung.`); return; }
    setError(""); setProgress(0); setResult(null); setBusy(true);
    let p = 0;
    const t = setInterval(() => {
      p += 20; setProgress(p);
      if (p >= 100) {
        clearInterval(t);
        setBusy(false);
        if (!app.consumeQuestion()) { setError("Bạn đã hết lượt hôm nay."); return; }
        setNote(`Tệp "${f.name}" (bản demo: nội dung được thay bằng văn bản mẫu, chưa đọc tệp thật)`);
        setResult(summarize(sampleText));
      }
    }, 350);
  };

  return (
    <div className="stack" role="tabpanel" id="panel-summary" aria-labelledby="tab-summary">
      <div className="row"><QuotaBar /></div>
      <div className="ui-card stack">
        <h2>Dán văn bản cần tóm tắt</h2>
        <p className="muted" style={{ margin: 0 }}>Dán hợp đồng, điều khoản sử dụng hoặc văn bản pháp luật. Mỗi lần tóm tắt tính vào số câu hỏi trong ngày.</p>
        <TextArea label="Nội dung văn bản" value={text} onChange={(e) => setText(e.target.value)} placeholder="Dán nội dung tại đây" rows={8} />
        <div className="row">
          <Button icon="summarize" loading={busy && progress === 0} disabled={!text.trim() || busy || app.questionsLeft === 0} onClick={() => run(text, "Nội dung bạn vừa dán")}>Tóm tắt</Button>
          <Button variant="ghost" onClick={() => setText(sampleText)}>Dùng văn bản mẫu</Button>
        </div>
      </div>

      {canUpload ? (
        <div className="ui-card stack">
          <h2>Hoặc tải tệp lên <Badge tone="brand">Premium</Badge></h2>
          <div className="dropzone">
            <Icon name="upload_file" size={40} />
            <strong>Chọn ảnh, PDF hoặc Word</strong>
            <span className="muted small">Tối đa {MAX_MB} MB. Trên điện thoại có thể chụp ảnh hợp đồng giấy.</span>
            <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
            <Button variant="secondary" icon="folder_open" disabled={busy} onClick={() => fileRef.current?.click()}>Chọn tệp</Button>
            {busy && progress > 0 && <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Đang đọc tài liệu"><i style={{ width: `${progress}%` }} /></div>}
          </div>
        </div>
      ) : (
        <UpgradePrompt compact title="Tải tệp hợp đồng để tóm tắt là tính năng Premium" desc="Gói Free dùng được bằng cách dán văn bản. Nâng cấp để tải ảnh, PDF hoặc Word." />
      )}

      {error && <p role="alert" className="notice" style={{ borderColor: "var(--c-danger)", color: "var(--c-danger)" }}><Icon name="error" /> {error}</p>}
      {busy && progress === 0 && <p aria-live="polite" className="muted">Đang đọc tài liệu...</p>}

      {result && (
        <div className="ui-card stack" aria-live="polite">
          <div className="row"><h2 style={{ margin: 0 }}>Kết quả tóm tắt</h2><Badge tone="neutral">Bản tóm tắt mẫu (dữ liệu minh hoạ)</Badge></div>
          <p className="muted small" style={{ margin: 0 }}>{note}</p>
          <p style={{ margin: 0 }}><strong>Loại văn bản:</strong> {result.kind}</p>
          <dl className="sum-grid">
            {result.sections.map((s) => <div key={s.label} className="sum-item"><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
          <h3 style={{ margin: 0 }}>Điều khoản đáng chú ý</h3>
          {result.flags.length === 0 ? <p className="muted">Chưa phát hiện điều khoản đáng chú ý trong bản mẫu.</p> :
            result.flags.map((f, i) => (
              <div key={i} className={`flag flag--${f.level}`}><Icon name="flag" /><div><strong>Mức lưu ý: {f.level}</strong><p><em>{f.clause}</em></p><p>{f.note}</p></div></div>
            ))}
          <Disclaimer />
        </div>
      )}
    </div>
  );
}
