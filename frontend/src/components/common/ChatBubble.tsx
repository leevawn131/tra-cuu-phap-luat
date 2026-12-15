import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import CitationCard from "./CitationCard";
import Disclaimer from "./Disclaimer";
import type { ChatMessage } from "../../types";

export default function ChatBubble({ m, onFollowUp }: { m: ChatMessage; onFollowUp?: (q: string) => void }) {
  const [copied, setCopied] = useState(false);

  if (m.role === "user") return <div className="bubble bubble--user"><p>{m.text}</p></div>;

  const copy = () => {
    void navigator.clipboard?.writeText(m.text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => undefined);
  };

  return (
    <div className="bubble bubble--bot">
      <span className="bubble-avatar" aria-hidden="true"><Icon name="smart_toy" size={20} /></span>
      <div className="bubble-card">
        <div className="bubble-head">
          <span className="bubble-role">Trợ lý VNeLaw</span>
          <button type="button" className="bubble-copy" onClick={copy}>
            <Icon name={copied ? "check_circle" : "content_copy"} size={15} />
            <span>{copied ? "Đã sao chép" : "Sao chép"}</span>
          </button>
        </div>
        <p className="bubble-text">{m.text}</p>
        {m.citations && m.citations.length > 0 && (
          <div className="citations">
            <strong className="small">Căn cứ pháp lý (bấm để xem điều khoản gốc)</strong>
            {m.citations.map((c, i) => <CitationCard key={c.unitId ?? c.label} c={c} index={c.unitId ? i + 1 : undefined} />)}
          </div>
        )}
        {m.followUps && m.followUps.length > 0 && onFollowUp && (
          <div className="bubble-followups">
            <span className="small muted">Gợi ý hỏi tiếp:</span>
            <div className="chips-row">
              {m.followUps.map((f) => <button key={f} type="button" className="ui-chip" onClick={() => onFollowUp(f)}>{f}</button>)}
            </div>
          </div>
        )}
        {m.suggestLawyer && (
          <Link className="ui-btn ui-btn--secondary ui-btn--sm" to="/ho-tro/hoi-luat-su"><Icon name="gavel" size={18} /> Vấn đề phức tạp? Hỏi luật sư</Link>
        )}
        {m.notice && <p className="small" role="status" style={{ color: "var(--c-warn)", margin: 0 }}>{m.notice}</p>}
        {m.sample && <span className="small muted">Câu trả lời mẫu (dữ liệu minh hoạ)</span>}
        <Disclaimer />
      </div>
    </div>
  );
}
