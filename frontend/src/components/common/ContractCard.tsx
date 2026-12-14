import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { fmtDate } from "../../lib/format";
import { contractStatus } from "../../lib/contract";
import type { UserContract } from "../../types";

export default function ContractCard({ c }: { c: UserContract }) {
  const s = contractStatus(c);
  return (
    <article className="ui-card contract-item">
      <div className="row"><Badge tone={s.tone}>{s.label}</Badge><Badge tone="brand">{c.kind}</Badge>{c.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}</div>
      <h3><Link to={`/hop-dong-cua-toi/${c.id}`}>{c.name}</Link></h3>
      <p className="muted small">{c.parties}</p>
      <dl className="meta-grid">
        <div><dt>Bắt đầu</dt><dd>{fmtDate(c.startDate)}</dd></div>
        <div><dt>Hết hạn</dt><dd>{fmtDate(c.endDate)}</dd></div>
      </dl>
      <Link className="ui-btn ui-btn--ghost" to={`/hop-dong-cua-toi/${c.id}`}><Icon name="visibility" size={20} /> Xem chi tiết</Link>
    </article>
  );
}
