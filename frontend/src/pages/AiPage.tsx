import ChatPanel from "../components/ai/ChatPanel";
import SummaryPanel from "../components/ai/SummaryPanel";
import ReaderPanel from "../components/ai/ReaderPanel";
import QuotaBar from "../components/ai/QuotaBar";
import Icon from "../components/ui/Icon";
import { useQueryParam } from "../hooks/useQueryParam";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

const AI_MODES = [
  { id: "chat", label: "Hỏi đáp pháp luật", sub: "Trích dẫn điều luật", icon: "chat", premium: false },
  { id: "summary", label: "Tóm tắt & lọc rủi ro", sub: "Dán hoặc tải hợp đồng", icon: "summarize", premium: false },
  { id: "reader", label: "Đọc hợp đồng", sub: "Bôi đen hoặc chạm để hỏi", icon: "text_select_start", premium: true },
] as const;

export default function AiPage() {
  const app = useApp();
  const [q] = useQueryParam("q");
  const [tabParam, setTab] = useQueryParam("tab");
  const [contractId] = useQueryParam("contract");
  const [clauseId] = useQueryParam("clause");
  const tab = ["chat", "summary", "reader"].includes(tabParam) ? tabParam : "chat";
  const readerLocked = !canUse(app.plan, "highlightAsk");

  return (
    <main>
      <div className="container ai-shell">
        <div className="ai-modebar">
          <div className="ai-modes" role="tablist" aria-label="Chức năng AI">
            {AI_MODES.map((m) => {
              const active = tab === m.id;
              const locked = m.premium && readerLocked;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  id={`tab-${m.id}`}
                  aria-selected={active}
                  aria-controls={`panel-${m.id}`}
                  className={`ai-modebtn ${active ? "is-active" : ""}`}
                  onClick={() => setTab(m.id === "chat" ? "" : m.id)}
                >
                  <span className="ai-mode-icon" aria-hidden="true"><Icon name={m.icon} size={20} /></span>
                  <span className="ai-mode-text">
                    <strong>{m.label}</strong>
                    <small>{m.sub}</small>
                  </span>
                  {locked && <Icon name="lock" size={16} label="Yêu cầu gói Premium" />}
                </button>
              );
            })}
          </div>
          <QuotaBar />
        </div>

        {tab === "chat" && <ChatPanel key={q} initialQuestion={q} />}
        {tab === "summary" && <SummaryPanel />}
        {tab === "reader" && <ReaderPanel initialContractId={contractId || undefined} focusClause={clauseId || undefined} />}
      </div>
    </main>
  );
}
