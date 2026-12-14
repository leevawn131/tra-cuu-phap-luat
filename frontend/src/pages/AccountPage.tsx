import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import ReminderSettings from "../components/common/ReminderSettings";
import TeamSection from "../components/common/TeamSection";
import SecuritySection from "../components/common/SecuritySection";
import { useQueryParam } from "../hooks/useQueryParam";
import QuotaBar from "../components/ai/QuotaBar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import { PLANS } from "../config/plans";
import { referralCodeOf } from "../lib/auth";
import { daysUntil, fmtDate } from "../lib/format";
import { useApp } from "../state/context";
import { DEMO } from "../api/client";

export default function AccountPage() {
  const app = useApp();
  const [isNew] = useQueryParam("moi");
  if (!app.user) {
    return <main className="container page-body"><EmptyState icon="account_circle" title="Bạn chưa đăng nhập" description="Đăng nhập để xem tài khoản, gói và lượt hỏi còn lại." action={<Link className="ui-btn ui-btn--primary" to="/dang-nhap?next=/tai-khoan">Đăng nhập</Link>} /></main>;
  }
  const left = app.planExpires ? daysUntil(app.planExpires) : null;
  return (
    <main>
      <PageHead title="Tài khoản" crumbs={[{ label: "Tài khoản" }]} />
      <div className="container page-body split">
        <div className="stack">
          {isNew && !app.user.emailVerified && <p className="notice" role="status" style={{ margin: 0 }}><Icon name="mark_email_unread" /> Tài khoản đã được tạo. Hãy mở email để xác thực địa chỉ email.</p>}
          <div className="ui-card stack-sm">
            <h2>Thông tin cá nhân</h2>
            <dl className="meta-grid"><div><dt>Họ tên</dt><dd>{app.user.name}</dd></div><div><dt>Email</dt><dd>{app.user.email}</dd></div><div><dt>Vai trò</dt><dd>{app.user.role === "lawyer" ? "Luật sư" : "Người dùng"}</dd></div></dl>
            <p className="muted small" style={{ margin: 0 }}>Mã giới thiệu của bạn: <strong>{referralCodeOf(app.user.email)}</strong> (mỗi bên được thêm 7 ngày Premium).</p>
          </div>
          <div className="ui-card stack-sm">
            <h2>Gói hiện tại</h2>
            <div className="row"><Badge tone={app.plan === "free" ? "neutral" : "brand"}>{PLANS[app.plan].name}</Badge>
              {app.plan !== "free" && app.planExpires && <span className="muted">Hạn dùng đến {fmtDate(app.planExpires)} {left !== null && `(còn ${Math.max(0, left)} ngày)`}</span>}</div>
            <QuotaBar />
            <div className="row"><Link className="ui-btn ui-btn--primary" to="/bang-gia">{app.plan === "free" ? "Nâng cấp gói" : "Xem các gói"}</Link>
              {app.user.role === "lawyer" && <Link className="ui-btn ui-btn--secondary" to="/ho-tro/danh-cho-luat-su">Hồ sơ luật sư</Link>}</div>
          </div>
          {app.plan === "business" && <TeamSection />}
          <ReminderSettings />
          <SecuritySection />
          <div className="ui-card stack-sm">
            <h2><Icon name="lock" /> Quyền riêng tư</h2>
            <p style={{ margin: 0 }}>Nội dung hợp đồng của bạn chỉ dùng để cung cấp các tính năng bạn yêu cầu. Xem đầy đủ tại <Link to="/gioi-thieu#bao-mat">Chính sách bảo mật</Link>.</p>
          </div>
        </div>
        <aside className="aside"><div className="ui-card stack-sm">
          <Button variant="secondary" icon="logout" onClick={() => app.logout()}>Đăng xuất</Button>
          {DEMO && <Button variant="ghost" icon="restart_alt" onClick={() => { app.resetDemo(); }}>Đặt lại dữ liệu demo</Button>}
        </div></aside>
      </div>
    </main>
  );
}
