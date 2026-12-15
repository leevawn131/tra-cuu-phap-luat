import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import { latestNews } from "../../data/news";
import { fmtDate } from "../../lib/format";

export default function HomeNews() {
  const [main, ...rest] = latestNews;
  return (
    <div className="home-col">
      <div className="home-col-head">
        <h2>Tin tức &amp; hướng dẫn pháp lý</h2>
        <Link to="/tin-tuc">Xem tất cả <Icon name="arrow_forward" size={18} /></Link>
      </div>

      <article className="home-feature">
        <div className="home-feature-head">
          <div className="row" style={{ justifyContent: "space-between", width: "100%" }}>
            <Badge tone="brand">{main.category}</Badge>
            <span className="home-feature-date">{fmtDate(main.date)}</span>
          </div>
          <span className="home-feature-wm" aria-hidden="true"><Icon name="newspaper" size={64} /></span>
        </div>
        <div className="home-feature-body">
          <div className="meta">
            <Badge tone="neutral">Dữ liệu minh hoạ</Badge>
            <span>Bài viết nổi bật</span>
          </div>
          <h3><Link to={`/tin-tuc/${main.id}`}>{main.title}</Link></h3>
          <p>{main.summary}</p>
          <Link className="home-read-more" to={`/tin-tuc/${main.id}`}>Đọc hướng dẫn <Icon name="arrow_forward" size={16} /></Link>
        </div>
      </article>

      <div className="home-news-list">
        {rest.slice(0, 3).map((n) => (
          <article key={n.id} className="home-row">
            <div className="home-row-body">
              <div className="meta">
                <span className="cat">{n.category}</span>
                <span>{fmtDate(n.date)}</span>
              </div>
              <h3><Link to={`/tin-tuc/${n.id}`}>{n.title}</Link></h3>
              <p className="home-row-desc">{n.summary}</p>
            </div>
            <Link className="home-row-go" to={`/tin-tuc/${n.id}`} aria-label={`Đọc ${n.title}`}>
              <Icon name="arrow_forward" size={18} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
