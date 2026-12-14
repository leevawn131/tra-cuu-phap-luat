import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import Icon from "../ui/Icon";

export type Crumb = { label: string; to?: string };

export default function PageHead({ title, desc, crumbs = [], children }: { title: string; desc?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="container">
        <nav className="crumbs" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="crumb">
              <Icon name="chevron_right" size={18} />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        {desc && <p className="page-desc">{desc}</p>}
        {children}
      </div>
    </div>
  );
}
