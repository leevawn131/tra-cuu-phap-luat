import { Link } from "react-router-dom";
import { useDataSource } from "../api/status";
import logoSlogan from "../assets/VNeLaw_logo_slogan.png";

const cols = [
  { title: "Tra cứu & hợp đồng", links: [["Văn bản pháp luật", "/van-ban"], ["Hợp đồng mẫu", "/hop-dong-mau"], ["Hợp đồng của tôi", "/hop-dong-cua-toi"], ["Tra cứu hợp đồng", "/hop-dong"], ["Tin tức pháp luật", "/tin-tuc"]] },
  { title: "Trợ lý và hỗ trợ", links: [["AI pháp luật", "/ai"], ["Tìm luật sư", "/ho-tro/luat-su"], ["Dành cho luật sư", "/ho-tro/danh-cho-luat-su"], ["Thông báo & nhắc hạn", "/thong-bao"], ["Tiện ích", "/tien-ich"]] },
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
          <div className="footer-bottom-row">
            <p style={{ margin: 0 }}>Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.</p>
            {source !== "unknown" && (
              <span className="footer-status">
                <span className={`footer-dot ${source === "api" ? "is-api" : "is-mock"}`} aria-hidden="true" />
                {source === "api" ? "Kết nối máy chủ VNeLaw" : "Đang dùng dữ liệu mẫu có sẵn"}
              </span>
            )}
          </div>
          <p style={{ margin: 0 }}>© 2026 VNeLaw. Đồ án nhóm 03, môn Sáng tạo và khởi nghiệp, Đại học Vinh.</p>
        </div>
      </div>
    </footer>
  );
}
