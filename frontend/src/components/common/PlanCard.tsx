import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Icon from "../ui/Icon";
import { formatVnd, PLANS } from "../../config/plans";
import type { PlanId } from "../../config/plans";
import type { Term } from "../../state/context";

const perks: Record<PlanId, string[]> = {
  free: ["Tra cứu văn bản, tin tức, hợp đồng mẫu", "Chatbot AI tối đa {n} câu mỗi ngày", "Tóm tắt văn bản bằng cách dán nội dung", "Không giới hạn thời gian, không cần thẻ"],
  premium: ["Mọi thứ của Free", "Quản lý hợp đồng và nhắc hạn", "Cảnh báo luật mới theo hợp đồng", "Tải tệp để tóm tắt, bôi đen để hỏi", "Chatbot AI {n} câu mỗi ngày"],
  business: ["Mọi thứ của Premium", "Nhiều tài khoản trong một đơn vị", "Ưu tiên kết nối luật sư", "Ưu đãi theo số lượng tài khoản (dự kiến)"],
};

export default function PlanCard({ id, term, current, highlight }: { id: PlanId; term: Term; current: boolean; highlight?: boolean }) {
  const p = PLANS[id];
  const price = term === "year" ? p.priceYear : p.priceMonth;
  const saving = p.priceMonth > 0 && term === "year" ? Math.round((1 - p.priceYear / 12 / p.priceMonth) * 100) : 0;
  return (
    <article className={`ui-card plan ${highlight ? "plan--hl" : ""}`}>
      {highlight && <Badge tone="brand">Phổ biến</Badge>}
      <h2>{p.name}</h2>
      <p className="muted small">{p.audience}</p>
      <p className="plan-price"><strong>{formatVnd(price)}</strong>{price > 0 && <span> / {term === "year" ? "12 tháng" : "tháng"}</span>}</p>
      {saving > 0 && <p className="plan-save"><Icon name="savings" size={18} /> Trả 10 tháng, dùng 12 tháng (khoảng {formatVnd(Math.round(p.priceYear / 12))} mỗi tháng, rẻ hơn khoảng {saving}%)</p>}
      <ul className="plan-list">
        {perks[id].map((t) => <li key={t}><Icon name="check_circle" size={20} filled /> {t.replace("{n}", String(p.dailyQuestions))}</li>)}
      </ul>
      {current ? <span className="ui-btn ui-btn--secondary" aria-disabled="true">Gói hiện tại</span>
        : id === "free" ? <Link className="ui-btn ui-btn--secondary" to="/dang-ky">Bắt đầu miễn phí</Link>
        : <Link className="ui-btn ui-btn--primary" to={`/thanh-toan?plan=${id}&term=${term}`}>Chọn gói {p.name}</Link>}
    </article>
  );
}
