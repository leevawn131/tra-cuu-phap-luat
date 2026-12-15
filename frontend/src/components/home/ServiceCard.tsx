import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import type { Service } from "../../data/homeData";

export default function ServiceCard({ s }: { s: Service }) {
  return (
    <Link to={s.href} className="service-card">
      <div className="service-top">
        <span className={`service-icon tone-icon--${s.tone}`}><Icon name={s.icon} size={26} /></span>
        {s.premium
          ? <span className="service-lock"><Icon name="lock" size={14} /> Premium</span>
          : <span className="service-free">{s.note}</span>}
      </div>
      <h3>{s.title}</h3>
      <p>{s.desc}</p>
      <span className="service-note">Mở tính năng <Icon name="arrow_forward" size={18} /></span>
    </Link>
  );
}
