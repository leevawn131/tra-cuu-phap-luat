import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import Icon from "../ui/Icon";

export type Crumb = { label: string; to?: string };

export default function PageHead({
  title,
  desc,
  crumbs = [],
  icon,
  actions,
  children,
}: {
  title: string;
  desc?: string;
  crumbs?: Crumb[];
  icon?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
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
        <div className="page-head-row">
          <div className="page-head-main">
            {icon && (
              <span className="page-head-icon" aria-hidden="true">
                <Icon name={icon} size={28} />
              </span>
            )}
            <div className="page-head-text">
              <h1>{title}</h1>
              {desc && <p className="page-desc">{desc}</p>}
            </div>
          </div>
          {actions && <div className="page-head-actions">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}
