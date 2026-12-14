import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import CitationCard from "./CitationCard";
import Disclaimer from "./Disclaimer";
import type { ChatMessage } from "../../types";

export default function ChatBubble({ m, onFollowUp }: { m: ChatMessage; onFollowUp?: (q: string) => void }) {
  if (m.role === "user") return <div className="bubble bubble--user"><p>{m.text}</p></div>;
  return (
    <div className="bubble bubble--bot">
      <span className="bubble-avatar" aria-hidden="true"><Icon name="smart_toy" size={20} /></span>
      <div className="bubble-body">
        <p>{m.text}</p>
        {m.citations && m.citations.length > 0 && (
          <div className="citations"><strong className="small">Căn cứ (bấm để xem nguồn)</strong>{m.citations.map((c, i) => <CitationCard key={c.unitId ?? c.label} c={c} index={c.unitId ? i + 1 : undefined} />)}</div>
        )}
        {m.followUps && onFollowUp && (
          <div className="chips-row">{m.followUps.map((f) => <button key={f} type="button" className="ui-chip" onClick={() => onFollowUp(f)}>{f}</button>)}</div>
        )}
        {m.suggestLawyer && (
          <Link className="ui-btn ui-btn--secondary" to="/ho-tro/hoi-luat-su"><Icon name="gavel" size={20} /> Vấn đề phức tạp? Hỏi luật sư</Link>
        )}
        {m.notice && <p className="small" role="status" style={{ color: "var(--c-warn)", margin: 0 }}>{m.notice}</p>}
        {m.sample && <span className="small muted">Câu trả lời mẫu (dữ liệu minh hoạ)</span>}
        <Disclaimer />
      </div>
    </div>
  );
}
