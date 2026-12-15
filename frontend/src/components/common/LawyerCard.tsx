import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import type { Lawyer } from "../../types";

const initials = (name: string) => {
  const clean = name.replace(/\s*\([^)]*\)/g, "").replace(/^(LS\.|Luật sư)\s*/i, "").trim();
  const w = clean.split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "LS";
};

export default function LawyerCard({ l }: { l: Lawyer }) {
  return (
    <article className="ui-card lawyer-item">
      <div className="lawyer-top">
        <span className="lawyer-avatar" aria-hidden="true">{initials(l.name)}</span>
        <div className="lawyer-head">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <h3><Link to={`/ho-tro/luat-su/${l.id}`}>{l.name}</Link></h3>
            <span className="lawyer-rating" aria-label={`Đánh giá ${l.rating} trên 5 từ ${l.reviews} lượt`}>
              <Icon name="star" size={16} filled /> <strong>{l.rating}</strong> <small>({l.reviews})</small>
            </span>
          </div>
          <div className="row" style={{ gap: 6, marginTop: 4 }}>
            {l.ad && <Badge tone="warn">Quảng cáo</Badge>}
            {l.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
          </div>
        </div>
      </div>

      <div className="row" style={{ gap: 6 }}>{l.fields.map((f) => <Badge key={f} tone="brand">{f}</Badge>)}</div>

      <dl className="meta-grid">
        <div><dt>Khu vực</dt><dd>{l.area}</dd></div>
        <div><dt>Kinh nghiệm</dt><dd>{l.years} năm</dd></div>
      </dl>

      <p className="muted small lawyer-bio">{l.bio}</p>

      <div className="row lawyer-actions">
        <Link className="ui-btn ui-btn--secondary ui-btn--sm" to={`/ho-tro/luat-su/${l.id}`}><Icon name="visibility" size={18} /> Xem hồ sơ</Link>
        <Link className="ui-btn ui-btn--primary ui-btn--sm" to={`/ho-tro/hoi-luat-su?lawyer=${l.id}&mode=booking`}><Icon name="event_available" size={18} /> Đặt lịch</Link>
      </div>
    </article>
  );
}
