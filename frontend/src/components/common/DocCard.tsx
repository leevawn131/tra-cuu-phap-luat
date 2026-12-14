import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { fmtDate } from "../../lib/format";
import type { LegalDoc } from "../../types";

export default function DocCard({ doc }: { doc: LegalDoc }) {
  const tone = doc.status === "Còn hiệu lực" ? "ok" : doc.status === "Hết hiệu lực" ? "danger" : "warn";
  return (
    <article className="ui-card doc-item">
      <div className="row">
        <Badge tone={tone}>{doc.status}</Badge>
        <Badge tone="brand">{doc.kind}</Badge>
        {doc.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
        {doc.isNew && <Badge tone="warn">Mới</Badge>}
      </div>
      <h3><Link to={`/van-ban/xem/${doc.id}`}>{doc.title}</Link></h3>
      <p className="muted">{doc.summary}</p>
      <dl className="meta-grid">
        <div><dt>Số hiệu</dt><dd>{doc.number}</dd></div>
        <div><dt>Cơ quan</dt><dd>{doc.issuer}</dd></div>
        <div><dt>Hiệu lực từ</dt><dd>{fmtDate(doc.effectiveDate)}</dd></div>
        <div><dt>Lĩnh vực</dt><dd>{doc.field}</dd></div>
      </dl>
      <div className="row">
        <Link className="ui-btn ui-btn--ghost" to={`/van-ban/xem/${doc.id}`}><Icon name="visibility" size={20} /> Xem chi tiết</Link>
        <Link className="ui-btn ui-btn--ghost" to={`/ai?q=${encodeURIComponent(`Tóm tắt ${doc.title}`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI</Link>
      </div>
    </article>
  );
}
