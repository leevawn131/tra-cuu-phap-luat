import { Link } from "react-router-dom";
import logo from "../assets/VNeLaw_logo.png";

export default function Logo() {
  return (
    <Link className="logo" to="/" aria-label="VNeLaw – về trang chủ">
      <img src={logo} alt="" height={44} />
      <span className="logo-text">VNeLaw</span>
    </Link>
  );
}
