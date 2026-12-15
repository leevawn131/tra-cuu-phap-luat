import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import UpgradePrompt from "../components/common/UpgradePrompt";
import ContractForm from "../components/contracts/ContractForm";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import TextArea from "../components/ui/TextArea";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";
import { extractContract } from "../lib/extract";
import type { Extracted } from "../lib/extract";
import { sampleText } from "../lib/summarize";
import { uid } from "../lib/format";
import { api } from "../api";
import { ApiError, DEMO } from "../api/client";
import AiConsent from "../components/common/AiConsent";
import type { UserContract } from "../types";

const OK_EXT = /\.(pdf|docx|jpe?g|png|txt)$/i;

export default function AddContractPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"pick" | "reading" | "confirm">("pick");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [paste, setPaste] = useState("");
  const [ex, setEx] = useState<Extracted | null>(null);
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  if (!canUse(app.plan, "myContracts")) {
    return (
      <main><PageHead title="Thêm hợp đồng" crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: "Thêm hợp đồng" }]} />
        <div className="container page-body"><UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để thêm hợp đồng và nhận nhắc hạn." /></div></main>
    );
  }

  /** Trích xuất qua máy chủ (LLM, có độ tin cậy từng trường). Backend tắt hoặc demo: trích xuất theo quy tắc trên máy. */
  const run = (text: string, name: string, why: string) => {
    setError(""); setPhase("reading"); setProgress(40); setNote(why);
    void (async () => {
      try {
        if (DEMO) throw new ApiError(0, "demo");
        const r = await api.extractContract(text, name);
        setProgress(100);
        setEx({ ...r, uncertain: r.uncertain } as Extracted);
        setNote(why + (r.source === "llm" ? " Thông tin được AI trích xuất, hãy kiểm tra trước khi lưu." : " AI chưa sẵn sàng nên trích xuất theo quy tắc, hãy kiểm tra kỹ."));
        setPhase("confirm");
      } catch (e) {
        if (e instanceof ApiError && e.status >= 400 && e.status < 500) { setError(e.message); setPhase("pick"); return; }
        setEx(extractContract(text, name)); setPhase("confirm");
      }
    })();
  };

  const pick = (f?: File) => {
    if (!f) return;
    if (!OK_EXT.test(f.name)) { setError("Định dạng không được hỗ trợ. Hãy chọn PDF, Word (DOCX), ảnh (JPG, PNG) hoặc TXT."); return; }
    if (f.size > 10 * 1024 * 1024) { setError("Tài liệu quá lớn (trên 10 MB). Hãy chọn tệp nhỏ hơn."); return; }
    if (DEMO) {
      if (/\.txt$/i.test(f.name)) {
        const r = new FileReader();
        r.onload = () => run(String(r.result ?? ""), f.name, "Đã đọc nội dung tệp văn bản.");
        r.readAsText(f);
      } else run(sampleText, f.name, "Chế độ demo: thông tin được trích từ văn bản mẫu.");
      return;
    }
    setError(""); setPhase("reading"); setProgress(15);
    api.uploadContract(f)
      .then((r) => run(r.text, f.name, `Đã đọc tệp "${f.name}"${r.ocrUsed ? " bằng nhận dạng chữ (OCR)" : ""}.`))
      .catch((e) => { setError(e instanceof ApiError ? e.message : "Không đọc được tệp."); setPhase("pick"); });
  };

  const initial = (e: Extracted): UserContract => ({ ...e, id: uid("hd"), notes: "" });
  const save = (c: UserContract) => { app.addContract(c); navigate(`/hop-dong-cua-toi/${c.id}`); };

  return (
    <main>
      <PageHead title="Thêm hợp đồng" desc="Thêm hợp đồng bằng cách tải tệp hoặc dán nội dung. Hệ thống trích xuất thông tin để bạn kiểm tra, chỉnh sửa rồi lưu." crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: "Thêm hợp đồng" }]} />
      <div className="container page-body stack">
        {phase === "pick" && (
          <>
            <div className="ui-card stack">
              <h2>Dán nội dung hợp đồng</h2>
              <TextArea label="Nội dung" value={paste} onChange={(e) => setPaste(e.target.value)} rows={8} placeholder="Dán hợp đồng, mỗi điều bắt đầu bằng &quot;Điều 1.&quot;" />
              <div className="row">
                <Button icon="manage_search" disabled={paste.trim().length < 20} onClick={() => run(paste, "Hợp đồng dán vào", "Đã trích xuất từ nội dung bạn dán.")}>Trích xuất thông tin</Button>
                <Button variant="ghost" onClick={() => setPaste(sampleText)}>Dùng văn bản mẫu</Button>
              </div>
            </div>
            <div className="ui-card stack">
              <h2>Hoặc tải tệp lên</h2>
              <AiConsent />
              <div className="dropzone">
                <Icon name="upload_file" size={40} />
                <strong>Chọn ảnh, PDF, Word hoặc tệp .txt</strong>
                <span className="muted small">PDF, DOCX, ảnh chụp (nhận dạng chữ tiếng Việt) hoặc TXT. Tối đa 10 MB.</span>
                <input ref={fileRef} type="file" hidden accept=".pdf,.docx,.jpg,.jpeg,.png,.txt" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
                <Button icon="folder_open" onClick={() => fileRef.current?.click()}>Chọn tệp</Button>
              </div>
              {error && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}><Icon name="error" size={18} /> {error}</p>}
            </div>
          </>
        )}
        {phase === "reading" && (
          <div className="ui-card stack" aria-live="polite">
            <h2>Đang đọc và trích xuất thông tin</h2>
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        {phase === "confirm" && ex && (
          <>
            <p className="notice" style={{ margin: 0 }}><Icon name="info" /> {note} Mục có nhãn "Cần kiểm tra" là nơi hệ thống chưa chắc chắn.</p>
            <ContractForm initial={initial(ex)} uncertain={ex.uncertain} submitLabel="Lưu hợp đồng" onSubmit={save} onCancel={() => setPhase("pick")} />
          </>
        )}
      </div>
    </main>
  );
}
