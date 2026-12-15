import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { fmtDate } from "../../lib/format";
import type { LegalDoc } from "../../types";

export default function DocCard({ doc }: { doc: LegalDoc }) {
  const tone = doc.status === "Còn hiệu lực" ? "ok" : doc.status === "Hết hiệu lực" ? "danger" : "warn";
  return (
    <article className={`ui-card doc-item doc-item--${tone}`}>
      <div className="doc-item-top">
        <div className="row" style={{ gap: 6 }}>
          <Badge tone={tone}>{doc.status}</Badge>
          <Badge tone="brand">{doc.kind}</Badge>
          {doc.isNew && <Badge tone="warn">Mới</Badge>}
          {doc.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
        </div>
        <code className="doc-number">{doc.number}</code>
      </div>
      <h3><Link to={`/van-ban/xem/${doc.id}`}>{doc.title}</Link></h3>
      <p className="muted">{doc.summary}</p>
      <div className="doc-strip">
        <span><strong>Cơ quan:</strong> {doc.issuer}</span>
        <span><strong>Hiệu lực từ:</strong> {fmtDate(doc.effectiveDate)}</span>
        <span><strong>Lĩnh vực:</strong> {doc.field}</span>
      </div>
      <div className="row">
        <Link className="ui-btn ui-btn--secondary ui-btn--sm" to={`/van-ban/xem/${doc.id}`}><Icon name="visibility" size={18} /> Xem toàn văn</Link>
        <Link className="ui-btn ui-btn--ghost ui-btn--sm" to={`/ai?q=${encodeURIComponent(`Tóm tắt ${doc.title}`)}`}><Icon name="smart_toy" size={18} /> Hỏi AI</Link>
      </div>
    </article>
  );
}
