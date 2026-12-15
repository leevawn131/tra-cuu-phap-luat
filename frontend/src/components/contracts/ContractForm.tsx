import { useState } from "react";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import TextField from "../ui/TextField";
import TextArea from "../ui/TextArea";
import SelectField from "../ui/SelectField";
import { MILESTONE_KINDS } from "../../lib/reminders";
import { clausesToText, textToClauses } from "../../lib/contract";
import { uid } from "../../lib/format";
import type { Milestone, UserContract } from "../../types";

type Draft = Omit<UserContract, "id" | "clauses"> & { text: string };

/** Biểu mẫu thêm và sửa hợp đồng: thông tin chính, các mốc nhắc hạn, điều khoản quan trọng, nội dung. */
export default function ContractForm({ initial, uncertain = [], submitLabel, onSubmit, onCancel }: {
  initial: UserContract; uncertain?: string[]; submitLabel: string; onSubmit: (c: UserContract) => void; onCancel: () => void;
}) {
  const [f, setF] = useState<Draft>({ ...initial, text: clausesToText(initial.clauses) });
  const [keys, setKeys] = useState(initial.keyClauses.join("\n"));
  const [touched, setTouched] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((s) => ({ ...s, [k]: v }));
  const setMs = (id: string, p: Partial<Milestone>) => set("milestones", f.milestones.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const flag = (k: string) => (uncertain.includes(k) ? <Badge tone="warn">Cần kiểm tra</Badge> : null);

  const errs = {
    name: !f.name.trim() ? "Hãy nhập tên hợp đồng" : "",
    start: !f.startDate ? "Hãy chọn ngày bắt đầu" : "",
    end: !f.endDate ? "Hãy chọn ngày hết hạn" : f.endDate < f.startDate ? "Ngày hết hạn phải sau ngày bắt đầu" : "",
    ms: f.milestones.some((m) => !m.label.trim() || !m.date) ? "Mỗi mốc cần có tên và ngày" : "",
  };
  const bad = Object.values(errs).some(Boolean);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (bad) return;
    const { text, ...rest } = f;
    // Luôn có mốc hết hạn khớp với ngày hết hạn
    const ms = rest.milestones.some((m) => m.kind === "expire") ? rest.milestones : [...rest.milestones, { id: uid("m"), label: "Ngày hết hạn", date: rest.endDate, kind: "expire" as const }];
    onSubmit({ ...rest, milestones: ms, id: initial.id, keyClauses: keys.split("\n").map((s) => s.trim()).filter(Boolean), clauses: textToClauses(text, initial.clauses), uncertain: [] });
  };

  return (
    <form className="ui-card stack" onSubmit={submit} noValidate>
      <div className="form-grid">
        <TextField className="full" label="Tên hợp đồng" value={f.name} onChange={(e) => set("name", e.target.value)} error={touched ? errs.name : undefined} />
        <div className="stack-sm"><div className="row">{flag("parties")}</div><TextField label="Bên liên quan" value={f.parties} onChange={(e) => set("parties", e.target.value)} /></div>
        <TextField label="Loại hợp đồng" value={f.kind} onChange={(e) => set("kind", e.target.value)} />
        <div className="stack-sm"><div className="row">{flag("startDate")}</div><TextField label="Ngày bắt đầu" type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} error={touched ? errs.start : undefined} /></div>
        <div className="stack-sm"><div className="row">{flag("endDate")}</div><TextField label="Ngày hết hạn" type="date" value={f.endDate} onChange={(e) => set("endDate", e.target.value)} error={touched ? errs.end : undefined} /></div>
        <TextField className="full" label="Thời gian và điều kiện gia hạn" value={f.renewNote} onChange={(e) => set("renewNote", e.target.value)} />
      </div>

      <div className="stack-sm">
        <h2 style={{ margin: 0 }}>Các mốc theo dõi và nhắc hạn</h2>
        <p className="muted small" style={{ margin: 0 }}>Hạn đóng tiền, ngày đáo hạn, hạn gia hạn, ngày hết hạn. Hệ thống nhắc theo số ngày bạn cài đặt.</p>
        {f.milestones.map((m) => (
          <div key={m.id} className="form-grid" style={{ gridTemplateColumns: "2fr 1fr 1fr auto", alignItems: "end" }}>
            <TextField label="Tên mốc" value={m.label} onChange={(e) => setMs(m.id, { label: e.target.value })} />
            <TextField label="Ngày" type="date" value={m.date} onChange={(e) => setMs(m.id, { date: e.target.value })} />
            <SelectField label="Loại" value={m.kind} onChange={(e) => setMs(m.id, { kind: e.target.value as Milestone["kind"] })} options={MILESTONE_KINDS} />
            <Button variant="ghost" icon="delete" aria-label={`Xoá mốc ${m.label}`} onClick={() => set("milestones", f.milestones.filter((x) => x.id !== m.id))} />
          </div>
        ))}
        {touched && errs.ms && <p role="alert" className="small" style={{ color: "var(--c-danger)", margin: 0 }}>{errs.ms}</p>}
        <div><Button variant="secondary" icon="add" onClick={() => set("milestones", [...f.milestones, { id: uid("m"), label: "", date: "", kind: "payment" }])}>Thêm mốc</Button></div>
      </div>

      <TextArea label="Điều khoản quan trọng (mỗi dòng một điều)" value={keys} onChange={(e) => setKeys(e.target.value)} rows={3} />
      <TextArea label="Nội dung hợp đồng (mỗi điều bắt đầu bằng &quot;Điều 1.&quot;, dùng để bôi đen hỏi)" value={f.text} onChange={(e) => set("text", e.target.value)} rows={10} />
      <TextArea label="Ghi chú của bạn" value={f.notes ?? ""} onChange={(e) => set("notes", e.target.value)} rows={2} />
      <div className="row"><Button variant="ghost" onClick={onCancel}>Huỷ</Button><span className="spacer" /><Button type="submit">{submitLabel}</Button></div>
    </form>
  );
}

