import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import ProfileForm from "../components/common/ProfileForm";
import SecuritySection from "../components/common/SecuritySection";
import EmptyState from "../components/ui/EmptyState";
import Icon from "../components/ui/Icon";
import { DEMO } from "../api/client";
import { useApp } from "../state/context";

/** Cài đặt và quyền riêng tư: sửa hồ sơ, đổi mật khẩu, đồng ý xử lý AI, xuất dữ liệu, xoá tài khoản. */
export default function SettingsPage() {
  const app = useApp();
  const { hash } = useLocation();
  // Mở từ trang Tài khoản kèm #ho-so, #bao-mat... thì cuộn tới đúng mục (đợi form tải xong).
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
    return () => clearTimeout(t);
  }, [hash]);
  if (!app.user) {
    return <main className="container page-body"><EmptyState icon="account_circle" title="Bạn chưa đăng nhập" description="Đăng nhập để thay đổi thông tin tài khoản." action={<Link className="ui-btn ui-btn--primary" to="/dang-nhap?next=/tai-khoan/cai-dat">Đăng nhập</Link>} /></main>;
  }
  return (
    <main>
      <PageHead title="Cài đặt và quyền riêng tư" crumbs={[{ label: "Tài khoản", to: "/tai-khoan" }, { label: "Cài đặt và quyền riêng tư" }]} />
      <div className="container page-body stack" style={{ maxWidth: 860 }}>
        {DEMO ? (
          <p className="notice" style={{ margin: 0 }}><Icon name="info" /> Chế độ dữ liệu mẫu không kết nối máy chủ nên chưa đổi được thông tin tài khoản.</p>
        ) : (
          <>
            <ProfileForm />
            <SecuritySection />
          </>
        )}
        <div id="quyen-rieng-tu" className="ui-card stack-sm settings-anchor">
          <h2><Icon name="lock" /> Quyền riêng tư</h2>
          <p style={{ margin: 0 }}>Nội dung hợp đồng, ngày sinh và số điện thoại của bạn chỉ dùng để cung cấp các tính năng bạn yêu cầu, không chia sẻ cho bên thứ ba. Xem đầy đủ tại <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>.</p>
        </div>
      </div>
    </main>
  );
}
