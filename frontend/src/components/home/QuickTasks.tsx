import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import { quickTasks } from "../../data/homeData";

export default function QuickTasks() {
  return (
    <section className="container quick-section" aria-labelledby="quick-tasks-heading">
      <div className="quick-head">
        <div>
          <h2 id="quick-tasks-heading">Bạn muốn làm gì ngay bây giờ?</h2>
          <p className="muted">Chọn nhanh một việc để bắt đầu mà không cần tìm menu.</p>
        </div>
        <Link className="ui-btn ui-btn--ghost ui-btn--sm" to="/hop-dong">
          <Icon name="search" size={18} /> Tra cứu &amp; rà soát hợp đồng
        </Link>
      </div>
      <div className="quick-grid">
        {quickTasks.map((t) => (
          <Link key={t.title} to={t.href} className={`quick-card quick-card--${t.tone}`}>
            <div className="quick-card-top">
              <span className={`tone-icon tone-icon--${t.tone}`} aria-hidden="true">
                <Icon name={t.icon} size={26} />
              </span>
              <span className="quick-tag">{t.tag}</span>
            </div>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
            <span className="quick-go">Bắt đầu <Icon name="arrow_forward" size={18} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
