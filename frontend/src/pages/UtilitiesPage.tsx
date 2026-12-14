import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Icon from "../components/ui/Icon";

const utilities = [
  { to: "/tien-ich/phat-nguoi", icon: "photo_camera", title: "Tra cứu phạt nguội", desc: "Nhập biển số để kiểm tra phương tiện có vi phạm bị ghi nhận hay không." },
  { to: "/tien-ich/muc-phat", icon: "traffic", title: "Tính mức phạt giao thông", desc: "Chọn loại phương tiện và hành vi để xem thông tin tham khảo." },
  { to: "/tien-ich/thoi-hieu", icon: "hourglass_top", title: "Tính thời hiệu", desc: "Tính ngày hết thời hiệu từ ngày bắt đầu và khoảng thời gian bạn nhập." },
  { to: "/tien-ich/tu-dien", icon: "menu_book", title: "Từ điển pháp lý", desc: "Tra nghĩa các thuật ngữ pháp lý thường gặp bằng ngôn ngữ dễ hiểu." },
];

export default function UtilitiesPage() {
  return (
    <main>
      <PageHead title="Tiện ích" desc="Các công cụ nhỏ giúp bạn xử lý nhanh việc pháp lý thường gặp. Dữ liệu trong bản demo là dữ liệu minh hoạ." crumbs={[{ label: "Tiện ích" }]} />
      <div className="container page-body">
        <div className="cards">
          {utilities.map((u) => (
            <Link key={u.to} to={u.to} className="service-card">
              <span className="service-icon"><Icon name={u.icon} size={28} /></span>
              <h3>{u.title}</h3><p>{u.desc}</p>
              <span className="service-note">Mở công cụ <Icon name="arrow_forward" size={18} /></span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
