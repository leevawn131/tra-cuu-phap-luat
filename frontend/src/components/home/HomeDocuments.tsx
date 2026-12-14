import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import { homeDocs } from "../../data/homeData";

export default function HomeDocuments() {
  return (
    <div className="home-col">
      <div className="home-col-head">
        <h2>Văn bản mới có hiệu lực</h2>
        <Link to="/van-ban/moi">Xem tất cả <Icon name="arrow_forward" size={18} /></Link>
      </div>
      <Badge tone="neutral">Dữ liệu minh hoạ</Badge>
      {homeDocs.map((d) => (
        <article key={d.no} className="doc-card">
          <div className="doc-top"><Badge tone="ok"><Icon name="check_circle" size={14} filled /> Còn hiệu lực</Badge><code>{d.no}</code></div>
          <h3>{d.title}</h3>
          <p>{d.desc}</p>
          <div className="doc-meta">
            <span>Cơ quan: <strong>{d.issuer}</strong></span>
            <span>Áp dụng: <strong>{d.effective}</strong></span>
          </div>
          <Link className="ui-btn ui-btn--ghost doc-link" to="/van-ban"><Icon name="visibility" size={20} /> Xem toàn văn</Link>
        </article>
      ))}
    </div>
  );
}
