import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import Icon from "./ui/Icon";
import Logo from "./Logo";
import { navItems } from "../data/navItems";
import type { NavItem } from "../data/navItems";
import { canUse } from "../config/plans";
import { computeReminders, urgentCount } from "../lib/reminders";
import { useApp } from "../state/context";

const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "?";
};

export default function NavBar() {
  const { pathname } = useLocation();
  const app = useApp();
  const { user } = app;
  const [drawer, setDrawer] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const openModeRef = useRef<"hover" | "click" | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  const urgent = user && canUse(app.plan, "myContracts")
    ? urgentCount(computeReminders(app.contracts, app.reminders.days))
    : 0;
  const planBadge = app.plan === "business" ? "BIZ" : app.plan === "premium" ? "PRO" : "";

  const isActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    const prefixes = item.matchPrefixes ?? [item.href];
    return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
  };

  const closeAll = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    openModeRef.current = null;
    setOpenMenu(null);
    setDrawer(false);
  }, []);

  // Esc đóng; bấm ra ngoài thì đóng dropdown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeAll();
      if (drawer) burgerRef.current?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        openModeRef.current = null;
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [closeAll, drawer]);

  // Ngăn kéo: khoá cuộn nền, đưa focus vào trong
  useEffect(() => {
    if (!drawer) return;
    document.body.style.overflow = "hidden";
    drawerRef.current?.focus();
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const hoverOpen = (label: string) => {
    window.clearTimeout(hideTimer.current);
    if (openModeRef.current === "click" && openMenu && openMenu !== label) {
      openModeRef.current = "hover";
    } else if (!openMenu) {
      openModeRef.current = "hover";
    }
    setOpenMenu(label);
  };

  const hoverClose = () => {
    if (openModeRef.current === "click") return;
    hideTimer.current = window.setTimeout(() => {
      openModeRef.current = null;
      setOpenMenu(null);
    }, 160);
  };

  const toggleMenu = (label: string) => {
    window.clearTimeout(hideTimer.current);
    if (openMenu === label && openModeRef.current === "click") {
      openModeRef.current = null;
      setOpenMenu(null);
      return;
    }
    openModeRef.current = "click";
    setOpenMenu(label);
  };

  const drawerNode = drawer ? createPortal(
    <div className="drawer-root" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeAll(); }}>
      <div className="drawer-backdrop" onClick={() => setDrawer(false)} />
      <div id="mobile-drawer" className="drawer" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} ref={drawerRef}>
        <div className="drawer-head">
          <Logo />
          <button type="button" className="ui-iconbtn" aria-label="Đóng menu" onClick={() => { setDrawer(false); burgerRef.current?.focus(); }}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer-quick">
          <Link to="/ai" className="drawer-quick-item is-ai"><Icon name="smart_toy" size={20} /><span>Hỏi AI ngay</span></Link>
          <Link to="/hop-dong-cua-toi" className="drawer-quick-item"><Icon name="folder_managed" size={20} /><span>Hợp đồng</span></Link>
          <Link to="/thong-bao" className="drawer-quick-item"><Icon name="notifications" size={20} /><span>Thông báo</span></Link>
        </div>
        <ul className="drawer-list">
          {navItems.map((item) => (
            <li key={item.label}>
              {item.children ? (
                <>
                  <button type="button" className={`drawer-row ${isActive(item) ? "is-active" : ""}`} aria-expanded={expanded === item.label}
                    onClick={() => setExpanded(expanded === item.label ? null : item.label)}>
                    <span className="drawer-row-label"><Icon name={item.icon} size={20} /> {item.label}</span>
                    <Icon name={expanded === item.label ? "expand_less" : "expand_more"} />
                  </button>
                  {expanded === item.label && (
                    <ul className="drawer-sub">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link to={c.href} aria-current={pathname === c.href ? "page" : undefined}>
                            <Icon name={c.icon} size={18} />
                            <span>{c.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <Link to={item.href} className={`drawer-row ${isActive(item) ? "is-active" : ""}`}>
                  <span className="drawer-row-label"><Icon name={item.icon} size={20} /> {item.label}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="drawer-foot">
          <Link className="ui-btn ui-btn--primary" to={user ? "/tai-khoan" : "/dang-nhap"}><Icon name="account_circle" size={20} /> {user ? `${user.name} (Tài khoản)` : "Đăng nhập"}</Link>
          {!user && <Link className="ui-btn ui-btn--secondary" to="/dang-ky">Tạo tài khoản miễn phí</Link>}
          <Link className="ui-btn ui-btn--ghost" to="/bang-gia">Xem bảng giá &amp; gói</Link>
        </div>
      </div>
    </div>,
    document.body,
  ) : null;

  return (
    <nav className="navbar" aria-label="Menu chính" ref={navRef}
      onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeAll(); }}>
      <div className="container navbar-inner">
        <Logo />

        <ul className="nav-desktop">
          {navItems.map((item) => {
            const active = isActive(item);
            if (!item.children) {
              return (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className={`nav-link ${item.highlight ? "nav-link--ai" : ""} ${active ? "is-active" : ""}`.trim()}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            }
            const open = openMenu === item.label;
            return (
              <li key={item.label} onMouseEnter={() => hoverOpen(item.label)} onMouseLeave={hoverClose}>
                <button
                  type="button"
                  className={`nav-link ${active ? "is-active" : ""}`.trim()}
                  aria-expanded={open}
                  aria-haspopup="true"
                  onClick={() => toggleMenu(item.label)}
                >
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                  <Icon name="expand_more" size={18} className={`caret ${open ? "is-open" : ""}`} />
                </button>
                {open && (
                  <ul className="dropdown dropdown--rich">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link to={c.href} aria-current={pathname === c.href ? "page" : undefined}>
                          <span className="dd-icon" aria-hidden="true"><Icon name={c.icon} size={20} /></span>
                          <span className="dd-text">
                            <strong>{c.label}</strong>
                            <small>{c.desc}</small>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <div className="nav-actions">
          <Link className="nav-bell" to="/thong-bao" aria-label={urgent > 0 ? `Thông báo (${urgent} mục cần chú ý)` : "Thông báo"} title="Thông báo & nhắc hạn">
            <Icon name="notifications" size={22} />
            {urgent > 0 && <span className="nav-bell-dot" aria-hidden="true" />}
          </Link>
          <Link className={`nav-pricing ${pathname === "/bang-gia" ? "is-active" : ""}`.trim()} to="/bang-gia">Bảng giá</Link>
          {user ? (
            <Link className="nav-account" to="/tai-khoan">
              <span className="nav-avatar" aria-hidden="true">{initials(user.name)}</span>
              <span className="topbar-name">{user.name}</span>
              {planBadge && <span className="nav-plan-pill">{planBadge}</span>}
            </Link>
          ) : (
            <div className="nav-auth">
              <Link className="ui-btn ui-btn--ghost ui-btn--sm" to="/dang-nhap">Đăng nhập</Link>
              <Link className="ui-btn ui-btn--primary ui-btn--sm nav-register" to="/dang-ky">Đăng ký</Link>
            </div>
          )}
          <button ref={burgerRef} type="button" className="burger" aria-expanded={drawer} aria-controls="mobile-drawer" aria-label="Mở menu" onClick={() => setDrawer(true)}>
            <Icon name="menu" size={24} />
          </button>
        </div>
      </div>

      {drawerNode}
    </nav>
  );
}
