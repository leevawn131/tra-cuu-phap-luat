import { Link } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./ui/Icon";
import { useNow } from "../hooks/useNow";

export default function TopBar() {
  const now = useNow();
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <Logo />
        <div className="topbar-right">
          <span className="clock" aria-hidden="true">{now}</span>
          <Link className="topbar-link" to="/bang-gia">Bảng giá</Link>
          <Link className="ui-btn ui-btn--secondary" to="/dang-nhap">
            <Icon name="account_circle" size={20} /> Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
