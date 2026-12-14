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
          <p>Hỏi bằng ngôn ngữ đời thường, nhận câu trả lời dễ hiểu kèm căn cứ pháp lý để bạn tự kiểm chứng.</p>
          <div className="ai-questions">
            <span>Thử hỏi:</span>
            {aiQuestions.map((q) => <Link key={q} to={`/ai?q=${encodeURIComponent(q)}`}>{q}</Link>)}
          </div>
        </div>
        <Link to="/ai" className="ui-btn ui-btn--lg ai-btn"><Icon name="chat" /> Trò chuyện với AI</Link>
      </div>
    </section>
  );
}
