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
import type { UserContract } from "../types";

const OK_EXT = /\.(pdf|docx?|jpe?g|png|txt)$/i;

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

  const run = (text: string, name: string, why: string) => {
    setError(""); setPhase("reading"); setProgress(0); setNote(why);
    let p = 0;
    const t = setInterval(() => {
      p += 25; setProgress(p);
      if (p >= 100) { clearInterval(t); setEx(extractContract(text, name)); setPhase("confirm"); }
    }, 300);
  };

  const pick = (f?: File) => {
    if (!f) return;
    if (!OK_EXT.test(f.name)) { setError("Định dạng không được hỗ trợ. Hãy chọn PDF, Word, ảnh (JPG, PNG) hoặc tệp văn bản .txt."); return; }
    if (f.size > 10 * 1024 * 1024) { setError("Tài liệu quá lớn (trên 10 MB). Hãy chọn tệp nhỏ hơn."); return; }
    if (/\.txt$/i.test(f.name)) {
      const r = new FileReader();
      r.onload = () => run(String(r.result ?? ""), f.name, "Đã đọc nội dung tệp văn bản.");
      r.onerror = () => setError("Không đọc được tệp. Hãy thử lại.");
      r.readAsText(f);
    } else {
      run(sampleText, f.name, "Bản demo chưa đọc được PDF, Word hoặc ảnh thật: thông tin dưới đây được trích từ văn bản mẫu. Hãy dán nội dung hoặc dùng tệp .txt để trích xuất thật.");
    }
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
                <Button icon="manage_search" disabled={!paste.trim()} onClick={() => run(paste, "Hợp đồng dán vào", "Đã trích xuất từ nội dung bạn dán.")}>Trích xuất thông tin</Button>
                <Button variant="ghost" onClick={() => setPaste(sampleText)}>Dùng văn bản mẫu</Button>
              </div>
            </div>
            <div className="ui-card stack">
              <h2>Hoặc tải tệp lên</h2>
              <div className="dropzone">
                <Icon name="upload_file" size={40} />
                <strong>Chọn ảnh, PDF, Word hoặc tệp .txt</strong>
                <span className="muted small">Tệp .txt được đọc thật. PDF, Word, ảnh: bản demo dùng nội dung mẫu. Tối đa 10 MB.</span>
                <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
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
