import { Link } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./ui/Icon";
import { useNow } from "../hooks/useNow";
import { useApp } from "../state/context";

export default function TopBar() {
  const now = useNow();
  const { user } = useApp();
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <Logo />
        <div className="topbar-right">
          <span className="clock" aria-hidden="true">{now}</span>
          <Link className="topbar-link" to="/bang-gia">Bảng giá</Link>
          <Link className="ui-btn ui-btn--secondary" to={user ? "/tai-khoan" : "/dang-nhap"}>
            <Icon name="account_circle" size={20} /> <span className="topbar-name">{user ? user.name : "Đăng nhập"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
