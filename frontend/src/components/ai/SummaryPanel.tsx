import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import TextArea from "../ui/TextArea";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import UpgradePrompt from "../common/UpgradePrompt";
import Disclaimer from "../common/Disclaimer";
import QuotaBar from "./QuotaBar";
import { summarize, sampleText } from "../../lib/summarize";
import { api } from "../../api";
import { ApiError, DEMO } from "../../api/client";
import AiConsent from "../common/AiConsent";
import CitationCard from "../common/CitationCard";
import type { Summary } from "../../lib/summarize";
import { canUse } from "../../config/plans";
import { useApp } from "../../state/context";

const OK_EXT = /\.(pdf|docx|jpe?g|png|txt)$/i;
const MAX_MB = 10;

export default function SummaryPanel() {
  const app = useApp();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Summary | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const canUpload = canUse(app.plan, "summarizeUpload");

  const [sample, setSample] = useState(false);

  /** Tóm tắt qua máy chủ (LLM). Khi backend tắt hoặc chế độ demo: dùng bản tóm tắt mẫu theo quy tắc. */
  const run = (source: string, label: string) => {
    if (!app.user) { navigate("/dang-nhap?next=%2Fai%3Ftab%3Dsummary"); return; }
    setError(""); setResult(null); setBusy(true); setNote(label);
    void (async () => {
      try {
        if (DEMO) throw new ApiError(0, "demo");
        const r = await api.summarize(source);
        if (r.quota) app.syncUsage(r.quota.limit - r.quota.left);
        setResult(r); setSample(false);
      } catch (e) {
        if (e instanceof ApiError && e.status === 429) setError(e.message);
        else if (e instanceof ApiError && e.status === 503) setError(`${e.message} Bạn hãy thử lại sau ít phút.`);
        else if (e instanceof ApiError && e.status >= 400 && e.status < 500) setError(e.message);
        else {
          if (!app.consumeQuestion()) { setError("Bạn đã hết lượt hôm nay."); return; }
          setResult(summarize(source)); setSample(true);
        }
      } finally {
        setBusy(false);
      }
    })();
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!app.user) { navigate("/dang-nhap?next=%2Fai%3Ftab%3Dsummary"); return; }
    if (!OK_EXT.test(f.name)) { setError("Định dạng không được hỗ trợ. Hãy chọn tệp PDF, Word (DOCX), ảnh (JPG, PNG) hoặc TXT."); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setError(`Tài liệu quá lớn (hơn ${MAX_MB} MB). Hãy chọn tệp nhỏ hơn hoặc dán một phần nội dung.`); return; }
    setError(""); setResult(null); setBusy(true); setProgress(30);
    api.uploadContract(f)
      .then((r) => { setProgress(100); run(r.text, `Tệp "${f.name}"${r.ocrUsed ? " (đã nhận dạng chữ bằng OCR)" : ""}`); })
      .catch((e) => { setError(e instanceof ApiError ? e.message : "Không đọc được tệp."); setBusy(false); })
      .finally(() => setProgress(0));
  };

  return (
    <div className="stack" role="tabpanel" id="panel-summary" aria-labelledby="tab-summary">
      <div className="row"><QuotaBar /></div>
      <div className="sum-input">
      <div className="ui-card stack">
        <h2>Dán văn bản cần tóm tắt</h2>
        <p className="muted" style={{ margin: 0 }}>Dán hợp đồng, điều khoản sử dụng hoặc văn bản pháp luật. Mỗi lần tóm tắt tính vào số câu hỏi trong ngày.</p>
        <TextArea label="Nội dung văn bản" value={text} onChange={(e) => setText(e.target.value)} placeholder="Dán nội dung tại đây" rows={10} />
        <div className="row">
          <Button icon="summarize" loading={busy && progress === 0} disabled={text.trim().length < 20 || busy || app.questionsLeft === 0} onClick={() => run(text, "Nội dung bạn vừa dán")}>Tóm tắt</Button>
          <Button variant="ghost" onClick={() => setText(sampleText)}>Dùng văn bản mẫu</Button>
        </div>
      </div>

      {canUpload ? (
        <div className="ui-card stack sum-upload">
          <h2>Hoặc tải tệp lên <Badge tone="brand">Premium</Badge></h2>
          <AiConsent />
          <div className="dropzone">
            <Icon name="upload_file" size={40} />
            <strong>Chọn ảnh, PDF hoặc Word</strong>
            <span className="muted small">Tối đa {MAX_MB} MB. Trên điện thoại có thể chụp ảnh hợp đồng giấy.</span>
            <input ref={fileRef} type="file" hidden accept=".pdf,.docx,.jpg,.jpeg,.png,.txt" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
            <Button variant="secondary" icon="folder_open" disabled={busy} onClick={() => fileRef.current?.click()}>Chọn tệp</Button>
            {busy && progress > 0 && <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Đang đọc tài liệu"><i style={{ width: `${progress}%` }} /></div>}
          </div>
        </div>
      ) : (
        <UpgradePrompt compact title="Tải tệp hợp đồng để tóm tắt là tính năng Premium" desc="Gói Free dùng được bằng cách dán văn bản. Nâng cấp để tải ảnh, PDF hoặc Word." />
      )}
      </div>

      {error && <p role="alert" className="notice" style={{ borderColor: "var(--c-danger)", color: "var(--c-danger)" }}><Icon name="error" /> {error}</p>}
      {busy && progress === 0 && <p aria-live="polite" className="muted">Đang đọc tài liệu...</p>}

      {result && (
        <div className="ui-card stack" aria-live="polite">
          <div className="row"><h2 style={{ margin: 0 }}>Kết quả tóm tắt</h2>{sample ? <Badge tone="neutral">Bản tóm tắt mẫu theo quy tắc (máy chủ AI chưa sẵn sàng)</Badge> : <Badge tone="brand">Tóm tắt bằng AI</Badge>}</div>
          <p className="muted small" style={{ margin: 0 }}>{note}</p>
          <p style={{ margin: 0 }}><strong>Loại văn bản:</strong> {result.kind}</p>
          <dl className="sum-grid">
            {result.sections.map((s) => <div key={s.label} className="sum-item"><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
          <h3 style={{ margin: 0 }}>Điều khoản đáng chú ý</h3>
          {result.flags.length === 0 ? <p className="muted">Chưa phát hiện điều khoản đáng chú ý trong bản mẫu.</p> :
            result.flags.map((f, i) => (
              <div key={i} className={`flag flag--${f.level}`}><Icon name="flag" /><div className="stack-sm"><strong>Mức lưu ý: {f.level}</strong><p><em>{f.clause}</em></p><p>{f.note}</p>{"citations" in f && Array.isArray(f.citations) && f.citations.map((c) => <CitationCard key={c.unitId ?? c.label} c={c} />)}</div></div>
            ))}
          <Disclaimer />
        </div>
      )}
    </div>
  );
}
