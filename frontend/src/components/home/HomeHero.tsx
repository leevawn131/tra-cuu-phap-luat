import { Link } from "react-router-dom";
import SearchBar from "../SearchBar";
import Icon from "../ui/Icon";
import heroBg from "../../assets/anhphapluat-background.jpg";
import drum from "../../assets/trong-dong.png";
import { popularSearches, trustPoints } from "../../data/homeData";

export default function HomeHero() {
  return (
    <section className="home-hero" style={{ backgroundImage: `url(${heroBg})` }}>
      <img className="home-hero-drum" src={drum} alt="" aria-hidden="true" />
      <div className="home-hero-inner container">
        <p className="home-hero-eyebrow">Tra cứu dễ dàng – Hiểu luật rõ ràng – Vững vàng pháp lý</p>
        <h1>Đồng hành cùng người dân vào kỷ nguyên mới</h1>
        <SearchBar />
        <div className="chips">
          <span>Tìm nhiều:</span>
          {popularSearches.map((p) => <Link key={p} to={`/van-ban?q=${encodeURIComponent(p)}`}>{p}</Link>)}
        </div>
        <ul className="trust">
          {trustPoints.map((t) => <li key={t.text}><Icon name={t.icon} size={20} /> {t.text}</li>)}
        </ul>
      </div>
    </section>
  );
}
