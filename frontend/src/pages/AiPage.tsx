import PageHead from "../components/common/PageHead";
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
  return (
    <main>
      <PageHead title="AI pháp luật" desc="Hỏi đáp, tóm tắt văn bản và bôi đen để hỏi ngay trên hợp đồng. Mọi câu trả lời đều kèm căn cứ để bạn tự kiểm chứng." crumbs={[{ label: "AI pháp luật" }]} />
      <div className="container page-body stack">
        <Tabs label="Chức năng AI" value={tab} onChange={(id) => setTab(id === "chat" ? "" : id)} tabs={[
          { id: "chat", label: "Hỏi đáp", icon: "chat" },
          { id: "summary", label: "Tóm tắt", icon: "summarize" },
          { id: "reader", label: "Đọc hợp đồng", icon: "text_select_start", locked: !canUse(app.plan, "highlightAsk") },
        ]} />
        {tab === "chat" && <ChatPanel key={q} initialQuestion={q} />}
        {tab === "summary" && <SummaryPanel />}
        {tab === "reader" && <ReaderPanel initialContractId={contractId || undefined} focusClause={clauseId || undefined} />}
      </div>
    </main>
  );
}
