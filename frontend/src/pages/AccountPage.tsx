import { Link } from "react-router-dom";
import ReminderSettings from "../components/common/ReminderSettings";
import TeamSection from "../components/common/TeamSection";
import { useQueryParam } from "../hooks/useQueryParam";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import { PLANS } from "../config/plans";
import { daysUntil, fmtDate } from "../lib/format";
import { useApp } from "../state/context";
import { DEMO } from "../api/client";

/** Chữ cái đầu của họ và tên cuối (kiểu Việt Nam: "Nguyễn Văn Đức" -> "NĐ"). */
const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "?";
};

const SETTINGS = [
  { to: "/tai-khoan/cai-dat#ho-so", icon: "badge", title: "Thông tin cá nhân", desc: "Tên đăng nhập, họ và tên, ngày sinh, số điện thoại" },
  { to: "/tai-khoan/cai-dat#bao-mat", icon: "shield_lock", title: "Mật khẩu và bảo mật", desc: "Đổi mật khẩu, xác thực email" },
  { to: "/tai-khoan/cai-dat#quyen-rieng-tu", icon: "lock", title: "Quyền riêng tư và dữ liệu", desc: "Cho phép xử lý bằng AI, xuất dữ liệu, xoá tài khoản" },
];

const SHORTCUTS = [
  { to: "/hop-dong-cua-toi", icon: "folder_managed", label: "Hợp đồng của tôi" },
  { to: "/thong-bao", icon: "notifications", label: "Thông báo" },
  { to: "/ho-tro/lich-tu-van", icon: "event", label: "Lịch tư vấn" },
  { to: "/ai", icon: "smart_toy", label: "AI pháp luật" },
];

export default function AccountPage() {
  const app = useApp();
  const [isNew] = useQueryParam("moi");
  if (!app.user) {
    return <main className="container page-body"><EmptyState icon="account_circle" title="Bạn chưa đăng nhập" description="Đăng nhập để xem tài khoản, gói và lượt hỏi còn lại." action={<Link className="ui-btn ui-btn--primary" to="/dang-nhap?next=/tai-khoan">Đăng nhập</Link>} /></main>;
  }
  const u = app.user;
  const paid = app.plan !== "free";
  const left = app.planExpires ? Math.max(0, daysUntil(app.planExpires)) : null;
  const soon = paid && left !== null && left <= 14;
  const used = app.limit - app.questionsLeft;
  const usedPct = Math.min(100, Math.round((used / app.limit) * 100));

  return (
    <main className="acc">
      <section className="acc-hero">
        <div className="container acc-hero-inner">
          <div className="acc-avatar" aria-hidden="true">{initials(u.name)}</div>
          <div className="acc-id">
            <h1>{u.name}</h1>
            <p>{u.email}</p>
            <div className="row acc-tags">
              <Badge tone={paid ? "brand" : "neutral"}>Gói {PLANS[app.plan].name}</Badge>
              <Badge>{u.role === "lawyer" ? "Luật sư" : "Người dùng"}</Badge>
              {!DEMO && (u.emailVerified ? <Badge tone="ok">Email đã xác thực</Badge> : <Badge tone="warn">Email chưa xác thực</Badge>)}
            </div>
          </div>
          <div className="acc-hero-actions">
            <Link className="ui-btn ui-btn--secondary" to="/tai-khoan/cai-dat"><Icon name="edit" size={20} /> Chỉnh sửa hồ sơ</Link>
            <Button variant="ghost" icon="logout" onClick={() => app.logout()}>Đăng xuất</Button>
          </div>
        </div>
      </section>

      <div className="container page-body acc-layout">
        <div className="stack">
          {isNew && !u.emailVerified && <p className="notice" role="status" style={{ margin: 0 }}><Icon name="mark_email_unread" /> Tài khoản đã được tạo. Hãy mở email để xác thực địa chỉ email.</p>}

          <section className="ui-card acc-plan" aria-labelledby="acc-plan-h">
            <div className="acc-plan-head">
              <div>
                <p className="acc-eyebrow">Gói dịch vụ</p>
                <h2 id="acc-plan-h">{PLANS[app.plan].name}</h2>
                <p className="muted" style={{ margin: 0 }}>
                  {paid && app.planExpires ? <>Hạn dùng đến <strong>{fmtDate(app.planExpires)}</strong>, còn {left} ngày</> : "Miễn phí, không giới hạn thời gian"}
                </p>
              </div>
              <Link className={`ui-btn ${paid && !soon ? "ui-btn--secondary" : "ui-btn--primary"}`} to="/bang-gia">{!paid ? "Nâng cấp gói" : soon ? "Gia hạn ngay" : "Đổi gói"}</Link>
            </div>
            {soon && <p className="acc-warn" role="status"><Icon name="schedule" size={20} /> Gói sắp hết hạn. Gia hạn để không gián đoạn quản lý hợp đồng và nhắc hạn.</p>}
            <div className="acc-meter">
              <div className="acc-meter-label"><span>Câu hỏi AI hôm nay</span><strong>{used}/{app.limit}</strong></div>
              <div className="acc-bar" role="progressbar" aria-label="Số câu hỏi đã dùng hôm nay" aria-valuemin={0} aria-valuemax={app.limit} aria-valuenow={used}>
                <span style={{ width: `${usedPct}%` }} className={app.questionsLeft === 0 ? "is-full" : ""} />
              </div>
              <p className="muted small" style={{ margin: 0 }}>{app.questionsLeft === 0 ? "Đã hết lượt hôm nay, lượt hỏi được làm mới vào 0 giờ." : `Còn ${app.questionsLeft} câu, làm mới vào 0 giờ mỗi ngày.`}</p>
            </div>
            {u.role === "lawyer" && <Link className="ui-btn ui-btn--secondary" to="/ho-tro/danh-cho-luat-su">Quản lý hồ sơ luật sư</Link>}
          </section>

          <section className="ui-card acc-list" aria-labelledby="acc-set-h">
            <h2 id="acc-set-h">Cài đặt và quyền riêng tư</h2>
            <ul>
              {SETTINGS.map((s) => (
                <li key={s.to}><Link to={s.to}>
                  <span className="acc-list-icon"><Icon name={s.icon} size={22} /></span>
                  <span className="acc-list-text"><strong>{s.title}</strong><span>{s.desc}</span></span>
                  <Icon name="chevron_right" />
                </Link></li>
              ))}
            </ul>
          </section>

          <ReminderSettings />
          {app.plan === "business" && <TeamSection />}
        </div>

        <aside className="aside">
          <nav className="ui-card acc-shortcuts" aria-label="Lối tắt">
            <h2>Lối tắt</h2>
            {SHORTCUTS.map((s) => <Link key={s.to} to={s.to}><Icon name={s.icon} size={22} /> {s.label}</Link>)}
          </nav>
          <div className="ui-card stack-sm">
            <p className="muted small" style={{ margin: 0 }}><Icon name="verified_user" size={18} /> Dữ liệu hợp đồng được mã hoá khi lưu. Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.</p>
            {DEMO && <Button variant="ghost" icon="restart_alt" onClick={() => app.resetDemo()}>Đặt lại dữ liệu mẫu</Button>}
          </div>
        </aside>
      </div>
    </main>
  );
}
