import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { daysUntil, fmtDate } from "../../lib/format";
import { contractStatus } from "../../lib/contract";
import type { UserContract } from "../../types";

export default function ContractCard({ c }: { c: UserContract }) {
  const s = contractStatus(c);
  const d = daysUntil(c.endDate);
  const remainText = c.terminated
    ? "Đã chấm dứt"
    : d < 0
      ? `Quá hạn ${Math.abs(d)} ngày`
      : d === 0
        ? "Hết hạn hôm nay"
        : `Còn ${d} ngày`;

  return (
    <article className={`ui-card contract-item contract-item--${s.tone}`}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 6 }}>
          <Badge tone={s.tone}>{s.label}</Badge>
          <Badge tone="brand">{c.kind}</Badge>
          {c.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
        </div>
        <span className="contract-days">{remainText}</span>
      </div>
      <h3><Link to={`/hop-dong-cua-toi/${c.id}`}>{c.name}</Link></h3>
      <p className="muted small" style={{ margin: 0 }}>{c.parties}</p>
      <dl className="meta-grid">
        <div><dt>Bắt đầu</dt><dd>{fmtDate(c.startDate)}</dd></div>
        <div><dt>Hết hạn</dt><dd>{fmtDate(c.endDate)}</dd></div>
      </dl>
      <div className="row">
        <Link className="ui-btn ui-btn--secondary ui-btn--sm" to={`/hop-dong-cua-toi/${c.id}`}><Icon name="visibility" size={18} /> Xem chi tiết</Link>
        {c.clauses.length > 0 && (
          <Link className="ui-btn ui-btn--ghost ui-btn--sm" to={`/ai?tab=reader&contract=${c.id}`}><Icon name="text_select_start" size={18} /> Đọc &amp; hỏi AI</Link>
        )}
      </div>
    </article>
  );
}
