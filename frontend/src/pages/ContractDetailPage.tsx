import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import DeadlineTimeline from "../components/common/DeadlineTimeline";
import ReminderSettings from "../components/common/ReminderSettings";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";
import TextArea from "../components/ui/TextArea";
import SelectField from "../components/ui/SelectField";
import { contractStatus, contractToTxt } from "../lib/contract";
import { addDays, fmtDate, uid } from "../lib/format";
import { sampleAlerts } from "../data/contracts";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

export default function ContractDetailPage() {
  const { id = "" } = useParams();
  const app = useApp();
  const navigate = useNavigate();
  const c = app.contracts.find((x) => x.id === id);
  const [modal, setModal] = useState<"" | "delete" | "renew">("");
  const [months, setMonths] = useState("12");
  const [notes, setNotes] = useState<string | null>(null);

  if (!canUse(app.plan, "myContracts")) return <main className="container page-body"><UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để xem và quản lý hợp đồng của bạn." /></main>;
  if (!c) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy hợp đồng" action={<Link className="ui-btn ui-btn--primary" to="/hop-dong-cua-toi">Về danh sách</Link>} /></main>;

  const s = contractStatus(c);
  const alerts = sampleAlerts.filter((a) => a.contractId === c.id);
  const toggleDone = (mid: string) => app.updateContract(c.id, { milestones: c.milestones.map((m) => (m.id === mid ? { ...m, done: !m.done } : m)) });
  const renew = () => {
    const end = addDays(c.endDate, Number(months) * 30);
    app.updateContract(c.id, {
      endDate: end, terminated: false,
      milestones: [...c.milestones.map((m) => (m.kind === "expire" ? { ...m, done: true } : m)), { id: uid("m"), label: `Hết hạn sau gia hạn ${months} tháng`, date: end, kind: "expire" as const }],
    });
    setModal("");
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([contractToTxt(c)], { type: "text/plain;charset=utf-8" }));
    a.download = `${c.name}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <main>
      <PageHead title={c.name} crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: c.name }]}>
        <div className="row" style={{ marginTop: 12 }}><Badge tone={s.tone}>{s.label}</Badge><Badge tone="brand">{c.kind}</Badge>{c.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}</div>
      </PageHead>
      <div className="container page-body split">
        <div className="stack">
          <div className="ui-card stack-sm">
            <h2>Thông tin chính</h2>
            <p className="muted" style={{ margin: 0 }}>{c.parties}</p>
            <dl className="meta-grid">
              <div><dt>Bắt đầu</dt><dd>{fmtDate(c.startDate)}</dd></div>
              <div><dt>Hết hạn</dt><dd>{fmtDate(c.endDate)}</dd></div>
              <div><dt>Gia hạn</dt><dd>{c.renewNote || "Chưa thiết lập"}</dd></div>
            </dl>
          </div>
          <div className="ui-card stack-sm">
            <h2>Dòng thời gian các mốc</h2>
            <DeadlineTimeline milestones={c.milestones} />
            <div className="stack-sm">
              {[...c.milestones].filter((m) => m.kind !== "start").sort((a, b) => a.date.localeCompare(b.date)).map((m) => (
                <label key={m.id} className="toggle-row"><span>{m.label} ({fmtDate(m.date)})</span>
                  <span className="row"><span className="small muted">{m.done ? "Đã xử lý" : "Chưa xử lý"}</span><input type="checkbox" checked={!!m.done} onChange={() => toggleDone(m.id)} aria-label={`Đánh dấu đã xử lý: ${m.label}`} /></span></label>
              ))}
            </div>
          </div>
          {c.keyClauses.length > 0 && <div className="ui-card stack-sm"><h2>Điều khoản quan trọng</h2><ul style={{ margin: 0, paddingLeft: 18 }}>{c.keyClauses.map((k) => <li key={k}>{k}</li>)}</ul></div>}
          {c.clauses.length > 0 && (
            <div className="ui-card stack-sm">
              <h2>Nội dung hợp đồng</h2>
              {c.clauses.map((cl) => (
                <div key={cl.id} className="clause">
                  <h3>{cl.title}</h3><p>{cl.text}</p>
                  <div className="row">
                    <Link className="ui-btn ui-btn--ghost" to={`/ai?tab=reader&contract=${c.id}&clause=${cl.id}`}><Icon name="text_select_start" size={20} /> Bôi đen để hỏi</Link>
                    <Link className="ui-btn ui-btn--ghost" to={`/ai?q=${encodeURIComponent(`Giải thích ${cl.title} trong ${c.name}`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về điều khoản này</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="ui-card stack-sm">
            <h2>Ghi chú</h2>
            <TextArea label="Ghi chú của bạn" value={notes ?? c.notes ?? ""} onChange={(e) => setNotes(e.target.value)} rows={3} />
            <div><Button variant="secondary" icon="save" disabled={notes === null || notes === (c.notes ?? "")} onClick={() => { app.updateContract(c.id, { notes: notes ?? "" }); setNotes(null); }}>Lưu ghi chú</Button></div>
          </div>
          {alerts.length > 0 && (
            <div className="ui-card stack-sm"><h2><Icon name="notifications_active" /> Cảnh báo luật mới</h2>
              {alerts.map((a) => <p key={a.id} style={{ margin: 0 }}><Link to="/thong-bao">{a.title}</Link> <Badge tone="neutral">Dữ liệu minh hoạ</Badge></p>)}
            </div>
          )}
        </div>
        <aside className="aside">
          <div className="ui-card stack-sm">
            <Link className="ui-btn ui-btn--primary" to={`/hop-dong-cua-toi/${c.id}/sua`}><Icon name="edit" size={20} /> Chỉnh sửa</Link>
            {c.clauses.length > 0 && <Link className="ui-btn ui-btn--secondary" to={`/ai?tab=reader&contract=${c.id}`}><Icon name="text_select_start" size={20} /> Đọc và bôi đen để hỏi</Link>}
            <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(`Tôi cần lưu ý gì trong ${c.name}?`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về hợp đồng</Link>
            <Button variant="secondary" icon="autorenew" onClick={() => setModal("renew")}>Gia hạn hợp đồng</Button>
            <Button variant="ghost" icon={c.terminated ? "undo" : "task_alt"} onClick={() => app.updateContract(c.id, { terminated: !c.terminated })}>{c.terminated ? "Mở lại hợp đồng" : "Đánh dấu đã chấm dứt"}</Button>
            <Button variant="ghost" icon="download" onClick={download}>Tải về (.txt)</Button>
            <Button variant="ghost" icon="delete" onClick={() => setModal("delete")}>Xoá hợp đồng</Button>
          </div>
          <ReminderSettings />
        </aside>
      </div>

      <Modal open={modal === "delete"} title="Xoá hợp đồng" onClose={() => setModal("")}>
        <div className="stack"><p style={{ margin: 0 }}>Bạn chắc chắn muốn xoá "{c.name}"? Các mốc nhắc hạn của hợp đồng này cũng bị xoá.</p>
          <div className="row"><Button variant="ghost" onClick={() => setModal("")}>Giữ lại</Button><span className="spacer" /><Button variant="danger" onClick={() => { app.removeContract(c.id); navigate("/hop-dong-cua-toi"); }}>Xoá</Button></div></div>
      </Modal>
      <Modal open={modal === "renew"} title="Gia hạn hợp đồng" onClose={() => setModal("")}>
        <div className="stack"><p style={{ margin: 0 }}>Hiện hết hạn ngày {fmtDate(c.endDate)}. Chọn thời gian gia hạn thêm, hệ thống sẽ thêm mốc hết hạn mới.</p>
          <SelectField label="Gia hạn thêm" value={months} onChange={(e) => setMonths(e.target.value)} options={["3", "6", "12", "24"].map((m) => ({ value: m, label: `${m} tháng` }))} />
          <p className="muted small" style={{ margin: 0 }}>Ngày hết hạn mới: {fmtDate(addDays(c.endDate, Number(months) * 30))}</p>
          <div className="row"><Button variant="ghost" onClick={() => setModal("")}>Huỷ</Button><span className="spacer" /><Button onClick={renew}>Gia hạn</Button></div></div>
      </Modal>
    </main>
  );
}
