import ServiceCard from "./ServiceCard";
import { services } from "../../data/homeData";

export default function ServiceGrid() {
  return (
    <section className="container home-block">
      <div className="home-head">
        <h2>Mọi việc pháp lý trong một nơi</h2>
        <p>Từ tra cứu, soạn hợp đồng đến theo dõi hạn và hỏi luật sư.</p>
      </div>
      <div className="service-grid">
        {services.map((s) => <ServiceCard key={s.title} s={s} />)}
      </div>
    </section>
  );
}
