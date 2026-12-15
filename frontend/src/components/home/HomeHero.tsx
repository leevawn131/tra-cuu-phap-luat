import SearchBar from "../SearchBar";
import Icon from "../ui/Icon";
import heroBg from "../../assets/anhphapluat-background.jpg";
import drum from "../../assets/trong-dong.png";
import { trustPoints } from "../../data/homeData";

export default function HomeHero() {
  return (
    <section className="home-hero" style={{ backgroundImage: `url(${heroBg})` }}>
      <img className="home-hero-drum" src={drum} alt="" aria-hidden="true" />
      <div className="home-hero-inner container">
        <p className="home-hero-eyebrow">VNeLaw · Tra cứu dễ dàng – Hiểu luật rõ ràng</p>
        <h1>Tra cứu pháp luật &amp; rà soát hợp đồng dễ hiểu</h1>
        <p className="home-hero-sub">
          Tìm văn bản còn hiệu lực, hỏi trợ lý AI kèm căn cứ trích dẫn và theo dõi hạn hợp đồng trên một nền tảng.
        </p>
        <SearchBar />
        <ul className="trust">
          {trustPoints.map((t) => <li key={t.text}><Icon name={t.icon} size={20} /> {t.text}</li>)}
        </ul>
      </div>
    </section>
  );
}
