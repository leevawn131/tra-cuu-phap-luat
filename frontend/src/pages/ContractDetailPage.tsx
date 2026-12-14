import { Link, useNavigate, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import DeadlineTimeline from "../components/common/DeadlineTimeline";
import ReminderSettings from "../components/common/ReminderSettings";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import { contractStatus } from "../lib/contract";
import { fmtDate } from "../lib/format";
import { sampleAlerts } from "../data/contracts";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

export default function ContractDetailPage() {
  const { id = "" } = useParams();
  const app = useApp();
  const navigate = useNavigate();
  const c = app.contracts.find((x) => x.id === id);

  if (!canUse(app.plan, "myContracts")) return <main className="container page-body"><UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để xem và quản lý hợp đồng của bạn." /></main>;
  if (!c) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy hợp đồng" action={<Link className="ui-btn ui-btn--primary" to="/hop-dong-cua-toi">Về danh sách</Link>} /></main>;

  const s = contractStatus(c);
  const alerts = sampleAlerts.filter((a) => a.contractId === c.id);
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
          <div className="ui-card stack-sm"><h2>Dòng thời gian các mốc</h2><DeadlineTimeline milestones={c.milestones} /></div>
          {c.keyClauses.length > 0 && <div className="ui-card stack-sm"><h2>Điều khoản quan trọng</h2><ul style={{ margin: 0, paddingLeft: 18 }}>{c.keyClauses.map((k) => <li key={k}>{k}</li>)}</ul></div>}
          {alerts.length > 0 && (
            <div className="ui-card stack-sm"><h2><Icon name="notifications_active" /> Cảnh báo luật mới</h2>
              {alerts.map((a) => <p key={a.id} style={{ margin: 0 }}><Link to="/thong-bao">{a.title}</Link> <Badge tone="neutral">Dữ liệu minh hoạ</Badge></p>)}
            </div>
          )}
        </div>
        <aside className="aside">
          <div className="ui-card stack-sm">
            {c.clauses.length > 0 && <Link className="ui-btn ui-btn--primary" to={`/ai?tab=reader&contract=${c.id}`}><Icon name="text_select_start" size={20} /> Đọc và bôi đen để hỏi</Link>}
            <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(`Tôi cần lưu ý gì trong ${c.name}?`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về điều khoản</Link>
            {!c.sample && <Button variant="ghost" icon="delete" onClick={() => { app.removeContract(c.id); navigate("/hop-dong-cua-toi"); }}>Xoá hợp đồng</Button>}
          </div>
          <ReminderSettings />
        </aside>
      </div>
    </main>
  );
}
