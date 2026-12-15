import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Badge from "../ui/Badge";
import { aiQuestions } from "../../data/homeData";

export default function AiBanner() {
  return (
    <section className="container home-block">
      <div className="ai-banner">
        <div className="ai-text">
          <Badge tone="brand"><Icon name="auto_awesome" size={16} /> Trợ lý AI pháp lý</Badge>
          <h2>Giải đáp và phân tích văn bản ngay khi bạn cần</h2>
          <p>Hỏi bằng ngôn ngữ đời thường, nhận câu trả lời rõ ràng kèm điều luật trích dẫn để bạn tự đối chiếu.</p>
          <ul className="ai-points">
            <li><Icon name="check_circle" size={18} filled /> Trả lời dễ hiểu, tránh thuật ngữ rối rắm</li>
            <li><Icon name="link" size={18} /> Dẫn trực tiếp đến từng điều, khoản trong văn bản</li>
            <li><Icon name="summarize" size={18} /> Hỗ trợ tóm tắt hợp đồng &amp; cảnh báo điểm rủi ro</li>
          </ul>
          <div className="ai-questions">
            <span>Thử hỏi:</span>
            {aiQuestions.map((q) => <Link key={q} to={`/ai?q=${encodeURIComponent(q)}`}>{q}</Link>)}
          </div>
          <div className="ai-cta-row">
            <Link to="/ai" className="ui-btn ui-btn--lg ai-btn"><Icon name="chat" size={20} /> Trò chuyện với AI</Link>
            <Link to="/ai?tab=summary" className="ui-btn ui-btn--lg ai-btn-ghost"><Icon name="summarize" size={20} /> Tóm tắt hợp đồng</Link>
          </div>
        </div>

        <div className="ai-preview" aria-label="Ví dụ minh hoạ câu trả lời từ VNeLaw AI">
          <div className="ai-preview-head">
            <span className="ai-preview-dot" aria-hidden="true" />
            <span>Xem trước câu trả lời từ AI</span>
          </div>
          <div className="ai-preview-user">
            Đặt cọc thuê nhà nhưng bên cho thuê đổi ý không cho thuê nữa thì xử lý thế nào?
          </div>
          <div className="ai-preview-bot">
            <div className="ai-preview-avatar" aria-hidden="true"><Icon name="balance" size={18} /></div>
            <div className="ai-preview-body">
              <p>
                Nếu bên nhận đặt cọc từ chối giao kết, thực hiện hợp đồng thì phải <strong>trả lại tiền đặt cọc</strong> và một khoản tiền tương đương giá trị tài sản đặt cọc, trừ khi hai bên có thoả thuận khác.
              </p>
              <Link to="/van-ban/xem/blds-2015#dieu-328" className="ai-preview-cite">
                <Icon name="menu_book" size={16} />
                <span>Bộ luật Dân sự 2015 · Điều 328 (Đặt cọc)</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
