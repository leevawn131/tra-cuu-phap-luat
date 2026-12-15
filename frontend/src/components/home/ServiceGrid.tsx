import ServiceCard from "./ServiceCard";
import { services } from "../../data/homeData";

export default function ServiceGrid() {
  return (
    <section className="container home-block">
      <div className="home-head">
        <h2>Quản lý hợp đồng, luật sư &amp; tiện ích mở rộng</h2>
        <p>Theo dõi hạn hợp đồng, nhận cảnh báo văn bản mới và kết nối chuyên gia khi cần.</p>
      </div>
      <div className="service-grid">
        {services.map((s) => <ServiceCard key={s.title} s={s} />)}
      </div>
    </section>
  );
}
