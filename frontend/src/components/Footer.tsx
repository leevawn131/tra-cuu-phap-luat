import { Link } from "react-router-dom";
import { useDataSource } from "../api/status";
import logoSlogan from "../assets/VNeLaw_logo_slogan.png";

const cols = [
  { title: "Tra cứu", links: [["Tra cứu hợp đồng", "/hop-dong"], ["Hợp đồng mẫu", "/hop-dong-mau"], ["Văn bản pháp luật", "/van-ban"], ["Tin tức", "/tin-tuc"]] },
  { title: "Trợ lý và hỗ trợ", links: [["AI pháp luật", "/ai"], ["Tìm luật sư", "/ho-tro/luat-su"], ["Dành cho luật sư", "/ho-tro/danh-cho-luat-su"], ["Tiện ích", "/tien-ich"]] },
  { title: "Tài khoản", links: [["Đăng nhập", "/dang-nhap"], ["Đăng ký", "/dang-ky"], ["Bảng giá", "/bang-gia"], ["Giới thiệu", "/gioi-thieu"]] },
];

export default function Footer() {
  const source = useDataSource();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-logo"><img src={logoSlogan} alt="VNeLaw – Tra cứu dễ dàng, hiểu luật rõ ràng, vững vàng pháp lý" /></span>
          <p>Pháp luật đồng hành cùng người dân.</p>
          <p className="footer-domain">vnelaw.com.vn</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="footer-title">{c.title}</h2>
            <ul>
              {c.links.map(([label, href]) => <li key={href}><Link to={href}>{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.</p>
          {source !== "unknown" && <p>Nguồn dữ liệu: {source === "api" ? "máy chủ VNeLaw (backend đang bật)" : "dữ liệu mẫu có sẵn trong ứng dụng (backend chưa bật)"}.</p>}
          <p>© 2026 VNeLaw. Đồ án nhóm 03, môn Sáng tạo và khởi nghiệp, Đại học Vinh.</p>
        </div>
      </div>
    </footer>
  );
}
