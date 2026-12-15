import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { fillClause } from "../data/templates";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";
import { addDays, todayISO, uid } from "../lib/format";
import type { UserContract } from "../types";

const steps = ["Điền thông tin", "Xem điều khoản", "Xem trước và lưu"];

export default function TemplateEditorPage() {
  const { id = "" } = useParams();
  const app = useApp();
  const navigate = useNavigate();
  const { data: t, loading, error, retry } = useAsync(() => api.getTemplate(id), id);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({ signDate: todayISO() });
  const [saved, setSaved] = useState(false);

  if (loading) return <main className="container page-body"><Skeleton height={32} width="50%" /><div style={{ height: 16 }} /><Skeleton height={260} /></main>;
  if (error) return <main className="container page-body"><EmptyState icon="wifi_off" title="Không tải được mẫu" action={<Button onClick={retry}>Thử lại</Button>} /></main>;
  if (!t) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy mẫu hợp đồng" action={<Link className="ui-btn ui-btn--primary" to="/hop-dong-mau">Về thư viện mẫu</Link>} /></main>;

  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const canSave = canUse(app.plan, "templateSave");
  const download = () => {
    const body = [t.name.toUpperCase(), "", ...t.clauses.map((c) => `${c.title}\n${fillClause(c.text, values)}`), "", "Dữ liệu minh hoạ. " + "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư."].join("\n\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    a.download = `${t.id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const save = () => {
    const sign = values.signDate || todayISO();
    const months = Number(values.term) || 12;
    const c: UserContract = {
      id: uid("hd"), name: `${t.name} (soạn từ mẫu)`, kind: t.name.replace("Hợp đồng ", ""),
      parties: `Bên A: ${values.partyA || "chưa điền"} | Bên B: ${values.partyB || "chưa điền"}`,
      startDate: sign, endDate: addDays(sign, months * 30), renewNote: "Chưa thiết lập",
      milestones: [{ id: "m1", label: "Ngày ký", date: sign, kind: "start" }, { id: "m2", label: "Ngày hết hạn dự kiến", date: addDays(sign, months * 30), kind: "expire" }],
      keyClauses: t.clauses.slice(0, 3).map((c) => c.title),
      clauses: t.clauses.map((c) => ({ id: c.id, title: c.title, text: fillClause(c.text, values), tags: [] })),
    };
    app.addContract(c);
    setSaved(true);
    setTimeout(() => navigate(`/hop-dong-cua-toi/${c.id}`), 700);
  };

  return (
    <main>
      <PageHead title={t.name} desc={t.desc} crumbs={[{ label: "Hợp đồng mẫu", to: "/hop-dong-mau" }, { label: t.name }]} />
      <div className="container page-body">
        <ol className="stepper" aria-label="Các bước">
          {steps.map((s, i) => (
            <li key={s} className={i === step ? "is-active" : i < step ? "is-done" : ""}>
              <button type="button" className="stepper-btn" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
                <Icon name={i < step ? "check_circle" : "radio_button_unchecked"} size={20} /> {s}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="ui-card stack">
            <div className="form-grid">
              {t.fields.map((f) => (
                <TextField key={f.key} label={f.label} type={f.type ?? "text"} placeholder={f.placeholder} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />
              ))}
            </div>
            <p className="muted small">Bạn có thể để trống, chỗ chưa điền sẽ hiện trong ngoặc vuông ở bản xem trước.</p>
            <div className="row"><span className="spacer" /><Button onClick={() => setStep(1)}>Tiếp tục</Button></div>
          </div>
        )}

        {step === 1 && (
          <div className="ui-card stack">
            <h2>Điều khoản gợi ý và giải thích</h2>
            {t.clauses.map((c) => (
              <div key={c.id}>
                <strong>{c.title}</strong>
                <p style={{ margin: "4px 0" }}>{fillClause(c.text, values)}</p>
                <p className="explain"><Icon name="lightbulb" size={16} /> {c.explain}</p>
              </div>
            ))}
            <Disclaimer />
            <div className="row"><Button variant="ghost" onClick={() => setStep(0)}>Quay lại</Button><span className="spacer" /><Button onClick={() => setStep(2)}>Xem trước</Button></div>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <div className="preview-doc" aria-label="Bản xem trước hợp đồng">
              <h2>{t.name.toUpperCase()}</h2>
              <p style={{ textAlign: "center" }}>Ngày ký: {values.signDate || "[chưa điền]"}</p>
              {t.clauses.map((c) => (<div key={c.id}><h3>{c.title}</h3><p>{fillClause(c.text, values)}</p></div>))}
              <p className="muted small">Dữ liệu minh hoạ. Mẫu cần được luật sư rà soát trước khi sử dụng thật.</p>
            </div>
            <Disclaimer />
            {!canSave && <UpgradePrompt compact title="Lưu vào Hợp đồng của tôi là tính năng Premium" desc="Bạn vẫn có thể tải bản nháp về máy. Nâng cấp để lưu hợp đồng, nhận nhắc hạn và cảnh báo luật mới." />}
            <div className="row">
              <Button variant="ghost" onClick={() => setStep(1)}>Quay lại</Button>
              <span className="spacer" />
              <Button variant="secondary" icon="download" onClick={download}>Tải bản nháp</Button>
              <Button icon={canSave ? "save" : "lock"} disabled={!canSave || saved} loading={saved} onClick={save}>Lưu vào Hợp đồng của tôi</Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
