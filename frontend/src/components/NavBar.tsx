import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Icon from "./ui/Icon";
import Logo from "./Logo";
import { navItems } from "../data/navItems";
import { useApp } from "../state/context";

export default function NavBar() {
  const { pathname } = useLocation();
  const { user } = useApp();
  const [drawer, setDrawer] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null); // dropdown desktop
  const [expanded, setExpanded] = useState<string | null>(null); // mục mở trong ngăn kéo
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const closeAll = useCallback(() => { setOpenMenu(null); setDrawer(false); }, []);

  // Esc đóng; bấm ra ngoài thì đóng dropdown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeAll();
      if (drawer) burgerRef.current?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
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

  const hoverOpen = (label: string) => { window.clearTimeout(hideTimer.current); setOpenMenu(label); };
  const hoverClose = () => { hideTimer.current = window.setTimeout(() => setOpenMenu(null), 150); };

  return (
    <nav className="navbar" aria-label="Menu chính" ref={navRef}
      onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeAll(); }}>
      <div className="container navbar-inner">
        <ul className="nav-desktop">
          {navItems.map((item) => {
            const active = isActive(item.href);
            if (!item.children) {
              return (
                <li key={item.label}>
                  <Link to={item.href} className={`nav-link ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>{item.label}</Link>
                </li>
              );
            }
            const open = openMenu === item.label;
            return (
              <li key={item.label} onMouseEnter={() => hoverOpen(item.label)} onMouseLeave={hoverClose}>
                <button type="button" className={`nav-link ${active ? "is-active" : ""}`} aria-expanded={open} aria-haspopup="true"
                  onClick={() => setOpenMenu(open ? null : item.label)}>
                  {item.label}
                  <Icon name="expand_more" size={20} className={`caret ${open ? "is-open" : ""}`} />
                </button>
                {open && (
                  <ul className="dropdown">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link to={c.href} aria-current={pathname === c.href ? "page" : undefined}>{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <button ref={burgerRef} type="button" className="burger" aria-expanded={drawer} aria-controls="mobile-drawer" onClick={() => setDrawer(true)}>
          <Icon name="menu" /> <span>Menu</span>
        </button>
      </div>

      {drawer && (
        <div className="drawer-root">
          <div className="drawer-backdrop" onClick={() => setDrawer(false)} />
          <div id="mobile-drawer" className="drawer" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} ref={drawerRef}>
            <div className="drawer-head">
              <Logo />
              <button type="button" className="ui-iconbtn" aria-label="Đóng menu" onClick={() => { setDrawer(false); burgerRef.current?.focus(); }}>
                <Icon name="close" />
              </button>
            </div>
            <ul className="drawer-list">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.children ? (
                    <>
                      <button type="button" className={`drawer-row ${isActive(item.href) ? "is-active" : ""}`} aria-expanded={expanded === item.label}
                        onClick={() => setExpanded(expanded === item.label ? null : item.label)}>
                        {item.label}
                        <Icon name={expanded === item.label ? "expand_less" : "expand_more"} />
                      </button>
                      {expanded === item.label && (
                        <ul className="drawer-sub">
                          {item.children.map((c) => (
                            <li key={c.href}><Link to={c.href}>{c.label}</Link></li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link to={item.href} className={`drawer-row ${isActive(item.href) ? "is-active" : ""}`}>{item.label}</Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <Link className="ui-btn ui-btn--primary" to={user ? "/tai-khoan" : "/dang-nhap"}><Icon name="account_circle" size={20} /> {user ? "Tài khoản" : "Đăng nhập"}</Link>
              <Link className="ui-btn ui-btn--secondary" to="/bang-gia">Bảng giá</Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
