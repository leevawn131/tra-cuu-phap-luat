import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { fmtDate } from "../../lib/format";
import type { NewsItem } from "../../types";

export default function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  return (
    <article className={`ui-card news-item ${featured ? "news-item--featured" : ""}`}>
      <div className="news-thumb" aria-hidden="true"><Icon name="newspaper" size={featured ? 56 : 32} /></div>
      <div className="news-main">
        <div className="row"><Badge tone="brand">{item.category}</Badge><span className="muted small">{fmtDate(item.date)}</span></div>
        <h3><Link to={`/tin-tuc/${item.id}`}>{item.title}</Link></h3>
        <p className="muted">{item.summary}</p>
      </div>
    </article>
  );
}
