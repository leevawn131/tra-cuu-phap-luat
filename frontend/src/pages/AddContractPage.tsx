import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import Badge from "../components/ui/Badge";
import TextField from "../components/ui/TextField";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";
import { addDays, todayISO, uid } from "../lib/format";
import type { UserContract } from "../types";

const OK_EXT = /\.(pdf|docx?|jpe?g|png)$/i;

type Form = { name: string; parties: string; startDate: string; endDate: string; payDay: string; renew: string; key: string };

export default function AddContractPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"pick" | "reading" | "confirm">("pick");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [form, setForm] = useState<Form>({ name: "", parties: "", startDate: "", endDate: "", payDay: "", renew: "", key: "" });
  const [uncertain, setUncertain] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof Form, v: string) => setForm((s) => ({ ...s, [k]: v }));

  if (!canUse(app.plan, "myContracts")) {
    return (
      <main><PageHead title="Thêm hợp đồng" crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: "Thêm hợp đồng" }]} />
        <div className="container page-body"><UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để thêm hợp đồng và nhận nhắc hạn." /></div></main>
    );
  }

  const read = (fileName: string) => {
    setError(""); setPhase("reading"); setProgress(0);
    let p = 0;
    const t = setInterval(() => {
      p += 25; setProgress(p);
      if (p >= 100) {
        clearInterval(t);
        const today = todayISO();
        setForm({ name: fileName.replace(/\.[^.]+$/, ""), parties: "Bên A: [chưa chắc chắn] | Bên B: [chưa chắc chắn]", startDate: today, endDate: addDays(today, 365), payDay: addDays(today, 30), renew: "Thông báo trước 30 ngày", key: "Đặt cọc; Gia hạn; Chấm dứt trước hạn" });
        setUncertain(["parties", "endDate"]);
        setPhase("confirm");
      }
    }, 350);
  };

  const pick = (f?: File) => {
    if (!f) return;
    if (!OK_EXT.test(f.name)) { setError("Định dạng không được hỗ trợ. Hãy chọn PDF, Word hoặc ảnh (JPG, PNG)."); return; }
    read(f.name);
  };

  const save = () => {
    const c: UserContract = {
      id: uid("hd"), name: form.name || "Hợp đồng chưa đặt tên", kind: "Khác", parties: form.parties,
      startDate: form.startDate, endDate: form.endDate, renewNote: form.renew,
      milestones: [
        { id: "m1", label: "Ngày bắt đầu", date: form.startDate, kind: "start" },
        ...(form.payDay ? [{ id: "m2", label: "Hạn đóng tiền gần nhất", date: form.payDay, kind: "payment" as const }] : []),
        { id: "m3", label: "Ngày hết hạn", date: form.endDate, kind: "expire" },
      ],
      keyClauses: form.key.split(";").map((s) => s.trim()).filter(Boolean), clauses: [], uncertain: [],
    };
    app.addContract(c);
    navigate(`/hop-dong-cua-toi/${c.id}`);
  };

  const flag = (k: string) => uncertain.includes(k) ? <Badge tone="warn">Cần kiểm tra</Badge> : null;
  const valid = form.name.trim() && form.startDate && form.endDate && form.endDate >= form.startDate;

  return (
    <main>
      <PageHead title="Thêm hợp đồng" desc="Tải hợp đồng lên, kiểm tra thông tin hệ thống trích xuất rồi lưu." crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: "Thêm hợp đồng" }]} />
      <div className="container page-body">
        {phase === "pick" && (
          <div className="ui-card stack">
            <div className="dropzone">
              <Icon name="upload_file" size={40} />
              <strong>Chọn ảnh, PDF hoặc Word</strong>
              <span className="muted small">Bản demo: hệ thống không đọc tệp thật mà tạo thông tin trích xuất mẫu để bạn kiểm tra.</span>
              <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
              <div className="row" style={{ justifyContent: "center" }}>
                <Button icon="folder_open" onClick={() => fileRef.current?.click()}>Chọn tệp</Button>
                <Button variant="secondary" onClick={() => read("Hợp đồng thuê nhà (tệp mẫu).pdf")}>Dùng tệp mẫu</Button>
              </div>
            </div>
            {error && <p role="alert" style={{ color: "var(--c-danger)", margin: 0 }}><Icon name="error" size={18} /> {error}</p>}
          </div>
        )}
        {phase === "reading" && (
          <div className="ui-card stack" aria-live="polite">
            <h2>Đang đọc và trích xuất thông tin</h2>
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        {phase === "confirm" && (
          <div className="ui-card stack">
            <h2>Kiểm tra thông tin vừa trích xuất</h2>
            <p className="muted" style={{ margin: 0 }}>Các mục có nhãn "Cần kiểm tra" là nơi hệ thống chưa chắc chắn. Dữ liệu dưới đây là minh hoạ.</p>
            <div className="form-grid">
              <TextField className="full" label="Tên hợp đồng" value={form.name} onChange={(e) => set("name", e.target.value)} error={!form.name.trim() ? "Hãy nhập tên hợp đồng" : undefined} />
              <div className="full stack-sm"><div className="row">{flag("parties")}</div><TextField label="Bên liên quan" value={form.parties} onChange={(e) => set("parties", e.target.value)} /></div>
              <TextField label="Ngày bắt đầu" type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
              <div className="stack-sm"><div className="row">{flag("endDate")}</div><TextField label="Ngày hết hạn" type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} error={form.endDate && form.endDate < form.startDate ? "Ngày hết hạn phải sau ngày bắt đầu" : undefined} /></div>
              <TextField label="Hạn đóng tiền gần nhất" type="date" value={form.payDay} onChange={(e) => set("payDay", e.target.value)} />
              <TextField label="Thời gian gia hạn" value={form.renew} onChange={(e) => set("renew", e.target.value)} />
              <TextField className="full" label="Điều khoản quan trọng (cách nhau bằng dấu chấm phẩy)" value={form.key} onChange={(e) => set("key", e.target.value)} />
            </div>
            <div className="row"><Button variant="ghost" onClick={() => setPhase("pick")}>Chọn tệp khác</Button><span className="spacer" /><Button icon="save" disabled={!valid} onClick={save}>Lưu hợp đồng</Button></div>
          </div>
        )}
      </div>
    </main>
  );
}
