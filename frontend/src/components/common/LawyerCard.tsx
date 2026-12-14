import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import type { Lawyer } from "../../types";

export default function LawyerCard({ l }: { l: Lawyer }) {
  return (
    <article className="ui-card lawyer-item">
      <div className="lawyer-top">
        <span className="lawyer-avatar" aria-hidden="true"><Icon name="person" size={32} /></span>
        <div>
          <h3><Link to={`/ho-tro/luat-su/${l.id}`}>{l.name}</Link></h3>
          <div className="row">
            {l.ad && <Badge tone="warn">Quảng cáo</Badge>}
            {l.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
          </div>
        </div>
      </div>
      <div className="row">{l.fields.map((f) => <Badge key={f} tone="brand">{f}</Badge>)}</div>
      <dl className="meta-grid">
        <div><dt>Khu vực</dt><dd>{l.area}</dd></div>
        <div><dt>Kinh nghiệm</dt><dd>{l.years} năm</dd></div>
        <div><dt>Đánh giá</dt><dd><Icon name="star" size={16} filled /> {l.rating} ({l.reviews})</dd></div>
      </dl>
      <p className="muted small">{l.bio}</p>
      <Link className="ui-btn ui-btn--secondary" to={`/ho-tro/luat-su/${l.id}`}>Xem hồ sơ</Link>
    </article>
  );
}
