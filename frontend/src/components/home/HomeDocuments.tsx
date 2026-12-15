import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import Skeleton from "../ui/Skeleton";
import Button from "../ui/Button";
import { useAsync } from "../../hooks/useAsync";
import { api } from "../../api";
import { fmtDate } from "../../lib/format";

export default function HomeDocuments() {
  const { data, loading, error, retry } = useAsync(() => api.searchDocuments({}), "home-docs");

  const shown = data
    ? [...data]
      .sort((a, b) => Number(a.sample) - Number(b.sample) || b.effectiveDate.localeCompare(a.effectiveDate))
      .slice(0, 4)
    : [];

  return (
    <div className="home-col">
      <div className="home-col-head">
        <h2>Văn bản pháp luật tiêu biểu</h2>
        <Link to="/van-ban">Xem tất cả <Icon name="arrow_forward" size={18} /></Link>
      </div>

      {loading && (
        <div className="stack-sm">
          {[1, 2, 3].map((k) => (
            <div key={k} className="doc-card">
              <Skeleton height={20} width="45%" />
              <Skeleton height={22} width="85%" />
              <Skeleton height={16} width="70%" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="doc-card stack-sm">
          <p className="muted" style={{ margin: 0 }}><Icon name="wifi_off" size={18} /> Không tải được danh sách văn bản.</p>
          <div><Button variant="secondary" size="sm" onClick={retry}>Thử lại</Button></div>
        </div>
      )}

      {!loading && !error && shown.map((d) => {
        const tone = d.status === "Còn hiệu lực" ? "ok" : d.status === "Hết hiệu lực" ? "danger" : "warn";
        return (
          <article key={d.id} className={`doc-card doc-card--${tone}`}>
            <div className="doc-top">
              <div className="row" style={{ gap: 6 }}>
                <Badge tone={tone}>
                  <Icon name={d.status === "Còn hiệu lực" ? "check_circle" : "info"} size={14} filled={d.status === "Còn hiệu lực"} />
                  {d.status}
                </Badge>
                <Badge tone="brand">{d.kind}</Badge>
                {d.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
              </div>
              <code>{d.number}</code>
            </div>
            <h3><Link to={`/van-ban/xem/${d.id}`}>{d.title}</Link></h3>
            <p>{d.summary}</p>
            <div className="doc-meta">
              <span>Cơ quan: <strong>{d.issuer}</strong></span>
              <span>Hiệu lực: <strong>{fmtDate(d.effectiveDate)}</strong></span>
            </div>
            <div className="doc-card-actions">
              <Link className="ui-btn ui-btn--secondary ui-btn--sm" to={`/van-ban/xem/${d.id}`}>
                <Icon name="visibility" size={18} /> Xem toàn văn
              </Link>
              <Link className="ui-btn ui-btn--ghost ui-btn--sm" to={`/ai?q=${encodeURIComponent(`Tóm tắt ${d.title}`)}`}>
                <Icon name="smart_toy" size={18} /> Hỏi AI
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
