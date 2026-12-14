import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import { latestNews } from "../../data/news";

export default function HomeNews() {
  const [main, ...rest] = latestNews;
  return (
    <div className="home-col">
      <div className="home-col-head">
        <h2>Tin tức pháp luật</h2>
        <Link to="/tin-tuc">Xem tất cả <Icon name="arrow_forward" size={18} /></Link>
      </div>
      <Badge tone="neutral">Dữ liệu minh hoạ</Badge>

      <article className="home-feature">
        <div className="h-thumb big" aria-hidden="true"><Icon name="newspaper" size={56} /></div>
        <div className="home-feature-body">
          <div className="meta"><Badge tone="brand">{main.category}</Badge><span>{main.date.split("-").reverse().join("/")}</span></div>
          <h3><Link to={`/tin-tuc/${main.id}`}>{main.title}</Link></h3>
          <p>{main.summary}</p>
        </div>
      </article>

      {rest.slice(0, 3).map((n) => (
        <article key={n.id} className="home-row">
          <div className="h-thumb" aria-hidden="true"><Icon name="article" size={28} /></div>
          <div>
            <div className="meta"><span className="cat">{n.category}</span><span>{n.date.split("-").reverse().join("/")}</span></div>
            <h3><Link to={`/tin-tuc/${n.id}`}>{n.title}</Link></h3>
          </div>
        </article>
      ))}
    </div>
  );
}
