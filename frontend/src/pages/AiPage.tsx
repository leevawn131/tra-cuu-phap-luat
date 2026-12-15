import { useEffect } from "react";
import Tabs from "../components/ui/Tabs";
import ChatPanel from "../components/ai/ChatPanel";
import SummaryPanel from "../components/ai/SummaryPanel";
import ReaderPanel from "../components/ai/ReaderPanel";
import { useQueryParam } from "../hooks/useQueryParam";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

export default function AiPage() {
  const app = useApp();
  const [q] = useQueryParam("q");
  const [tabParam, setTab] = useQueryParam("tab");
  const [contractId] = useQueryParam("contract");
  const [clauseId] = useQueryParam("clause");
  const tab = ["chat", "summary", "reader"].includes(tabParam) ? tabParam : "chat";
  useEffect(() => {
    const h = document.querySelector<HTMLElement>(".site-header");
    if (!h) return;
    const set = () => document.documentElement.style.setProperty("--site-header-h", `${h.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(h);
    return () => ro.disconnect();
  }, []);
  return (
    <main>
      <div className="container ai-shell">
        <div className="ai-tabs"><Tabs label="Chức năng AI" value={tab} onChange={(id) => setTab(id === "chat" ? "" : id)} tabs={[
          { id: "chat", label: "Hỏi đáp", icon: "chat" },
          { id: "summary", label: "Tóm tắt", icon: "summarize" },
          { id: "reader", label: "Đọc hợp đồng", icon: "text_select_start", locked: !canUse(app.plan, "highlightAsk") },
        ]} /></div>
        {tab === "chat" && <ChatPanel key={q} initialQuestion={q} />}
        {tab === "summary" && <SummaryPanel />}
        {tab === "reader" && <ReaderPanel initialContractId={contractId || undefined} focusClause={clauseId || undefined} />}
      </div>
    </main>
  );
}
