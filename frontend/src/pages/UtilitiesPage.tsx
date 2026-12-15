import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Icon from "../components/ui/Icon";

const utilities = [
  { to: "/tien-ich/phat-nguoi", icon: "photo_camera", tone: "amber", tag: "Giao thông", title: "Tra cứu phạt nguội", desc: "Nhập biển số để kiểm tra phương tiện có vi phạm bị ghi nhận hay không." },
  { to: "/tien-ich/muc-phat", icon: "traffic", tone: "navy", tag: "Giao thông", title: "Tính mức phạt giao thông", desc: "Chọn loại phương tiện và hành vi để xem mức phạt và hình thức bổ sung tham khảo." },
  { to: "/tien-ich/thoi-hieu", icon: "hourglass_top", tone: "emerald", tag: "Tính toán", title: "Tính thời hiệu", desc: "Tính ngày hết thời hiệu từ ngày bắt đầu và khoảng thời gian bạn nhập." },
  { to: "/tien-ich/tu-dien", icon: "menu_book", tone: "blue", tag: "Thuật ngữ", title: "Từ điển pháp lý", desc: "Tra nghĩa các thuật ngữ pháp lý thường gặp bằng ngôn ngữ đời thường dễ hiểu." },
] as const;

export default function UtilitiesPage() {
  return (
    <main>
      <PageHead icon="apps" title="Tiện ích pháp lý" desc="Các công cụ nhỏ giúp bạn xử lý nhanh việc pháp lý thường gặp. Dữ liệu trong bản demo là dữ liệu minh hoạ." crumbs={[{ label: "Tiện ích" }]} />
      <div className="container page-body">
        <div className="cards cards--2">
          {utilities.map((u) => (
            <Link key={u.to} to={u.to} className="service-card">
              <div className="service-top">
                <span className={`service-icon tone-icon--${u.tone}`}><Icon name={u.icon} size={28} /></span>
                <span className="service-free">{u.tag}</span>
              </div>
              <h3>{u.title}</h3>
              <p>{u.desc}</p>
              <span className="service-note">Mở công cụ <Icon name="arrow_forward" size={18} /></span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
