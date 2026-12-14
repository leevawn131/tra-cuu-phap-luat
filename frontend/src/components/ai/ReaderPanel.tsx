import { useEffect, useRef, useState } from "react";
import SelectField from "../ui/SelectField";
import Icon from "../ui/Icon";
import UpgradePrompt from "../common/UpgradePrompt";
import Disclaimer from "../common/Disclaimer";
import CitationCard from "../common/CitationCard";
import QuotaBar from "./QuotaBar";
import { api } from "../../api";
import { ApiError } from "../../api/client";
import { canUse } from "../../config/plans";
import { useApp } from "../../state/context";
import { norm } from "../../lib/format";
import type { Canned } from "../../data/chat";

type Mode = "explain" | "basis" | "related";
type Sel = { text: string; clauseId: string; x: number; y: number };
type Answer = { mode: Mode; quote: string; clauseId: string; canned?: Canned };

const modeLabel: Record<Mode, string> = { explain: "Giải thích", basis: "Căn cứ pháp lý", related: "Điều khoản liên quan" };

export default function ReaderPanel({ initialContractId, focusClause }: { initialContractId?: string; focusClause?: string }) {
  const app = useApp();
  const [contractId, setContractId] = useState(initialContractId ?? app.contracts[0]?.id ?? "");
  const [sel, setSel] = useState<Sel | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusClause) wrap.current?.querySelector(`[data-clause="${focusClause}"]`)?.scrollIntoView({ block: "center" });
  }, [focusClause]);

  if (!canUse(app.plan, "highlightAsk")) {
    return <UpgradePrompt title="Bôi đen để hỏi ngay trên hợp đồng là tính năng Premium" desc="Bôi đen một thuật ngữ hay điều khoản để được giải thích, xem căn cứ pháp lý và các điều khoản liên quan. Nâng cấp để sử dụng." />;
  }
  const contract = app.contracts.find((c) => c.id === contractId) ?? app.contracts[0];
  if (!contract) return <UpgradePrompt compact title="Bạn chưa có hợp đồng nào" desc="Hãy thêm hợp đồng ở mục Hợp đồng của tôi hoặc soạn từ Hợp đồng mẫu." />;

  const relatedIds = (a: Answer | null) => {
    if (!a) return new Set<string>();
    const text = norm(a.quote);
    const own = contract.clauses.find((c) => c.id === a.clauseId);
    const tags = new Set([...(own?.tags ?? []), ...contract.clauses.flatMap((c) => c.tags).filter((t) => text.includes(norm(t)))]);
    return new Set(contract.clauses.filter((c) => c.id !== a.clauseId && c.tags.some((t) => tags.has(t))).map((c) => c.id));
  };
  const related = relatedIds(answer);

  const capture = () => {
    const s = window.getSelection();
    const text = s?.toString().trim() ?? "";
    if (!s || s.rangeCount === 0 || text.length < 2 || !wrap.current) { setSel(null); return; }
    const range = s.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const el = (node.nodeType === 1 ? (node as Element) : node.parentElement)?.closest("[data-clause]") as HTMLElement | null;
    if (!el || !wrap.current.contains(el)) { setSel(null); return; }
    const r = range.getBoundingClientRect();
    const w = wrap.current.getBoundingClientRect();
    setSel({ text, clauseId: el.dataset.clause ?? "", x: r.left - w.left + r.width / 2, y: r.top - w.top });
  };

  const ask = async (mode: Mode) => {
    if (!sel) return;
    const base: Answer = { mode, quote: sel.text, clauseId: sel.clauseId };
    setErr("");
    if (mode === "related") { setAnswer(base); setSel(null); return; }
    if (app.questionsLeft <= 0) { setErr("Bạn đã hết lượt hỏi hôm nay."); setSel(null); return; }
    setBusy(true); setAnswer(base); setSel(null);
    const clauseText = contract.clauses.find((c) => c.id === base.clauseId)?.text ?? "";
    try {
      const canned = await api.explain(base.quote, mode, clauseText);
      if (canned.quota) app.syncUsage(canned.quota.limit - canned.quota.left);
      else app.consumeQuestion();
      setAnswer({ ...base, canned });
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Không lấy được câu trả lời. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  };

  const relatedClauses = contract.clauses.filter((c) => related.has(c.id));

  return (
    <div className="stack" role="tabpanel" id="panel-reader" aria-labelledby="tab-reader">
      <div className="row"><QuotaBar /><span className="spacer" /></div>
      <SelectField label="Chọn hợp đồng" value={contract.id} onChange={(e) => { setContractId(e.target.value); setAnswer(null); setSel(null); }} options={app.contracts.map((c) => ({ value: c.id, label: c.name }))} />
      <p className="muted small" style={{ margin: 0 }}><Icon name="text_select_start" size={18} /> Bôi đen một thuật ngữ hoặc câu trong hợp đồng, thanh công cụ sẽ hiện ra.</p>
      <div className="split split--wide-aside">
        <div ref={wrap} className="reader" style={{ position: "relative" }} onMouseUp={capture} onKeyUp={capture} onTouchEnd={() => setTimeout(capture, 50)}>
          {sel && (
            <div className="sel-toolbar" style={{ left: Math.max(100, sel.x), top: sel.y }} role="toolbar" aria-label="Hỏi về đoạn đã chọn" onMouseDown={(e) => e.preventDefault()}>
              {(Object.keys(modeLabel) as Mode[]).map((m) => <button key={m} type="button" onClick={() => void ask(m)}>{modeLabel[m]}</button>)}
            </div>
          )}
          <h2 style={{ marginTop: 0 }}>{contract.name}</h2>
          {contract.clauses.map((c) => (
            <section key={c.id} data-clause={c.id} className={`clause ${related.has(c.id) ? "is-related" : ""} ${answer?.clauseId === c.id || (!answer && focusClause === c.id) ? "is-focus" : ""}`}>
              {/* Hợp đồng lưu trước đây có thể dồn cả nội dung vào tiêu đề ("Điều 1. Thời hạn từ ngày..."): tách ra để vẫn bôi đen được */}
              <h3>{c.text ? c.title : (c.title.match(/^Điều\s+\d+[a-z]?/i)?.[0] ?? c.title)}</h3>
              <p>{c.text || c.title.replace(/^Điều\s+\d+[a-z]?\s*[.:]?\s*/i, "")}</p>
            </section>
          ))}
        </div>
        <aside className={`aside ${answer ? "answer-sheet" : ""}`} aria-live="polite">
          {err && <p role="alert" className="notice" style={{ borderColor: "var(--c-danger)", color: "var(--c-danger)" }}><Icon name="error" /> {err}</p>}
          {!answer ? (
            <div className="answer-panel"><h3 style={{ margin: 0 }}>Ngăn trả lời</h3><p className="muted">Chưa chọn đoạn nào. Hãy bôi đen một đoạn trong hợp đồng.</p></div>
          ) : (
            <div className="answer-panel stack-sm">
              <div className="row"><h3 style={{ margin: 0 }}>{modeLabel[answer.mode]}</h3><span className="spacer" /><button type="button" className="ui-iconbtn" aria-label="Đóng ngăn trả lời" onClick={() => setAnswer(null)}><Icon name="close" /></button></div>
              <blockquote>{answer.quote}</blockquote>
              {answer.mode === "related" ? (
                relatedClauses.length === 0 ? <p className="muted">Không tìm thấy điều khoản liên quan rõ ràng. Các điều khoản liên quan (nếu có) được tô nhẹ trong hợp đồng.</p> : (
                  <ul className="stack-sm" style={{ margin: 0, paddingLeft: 18 }}>{relatedClauses.map((c) => <li key={c.id}><strong>{c.title}</strong> (đã tô nhẹ trong hợp đồng)</li>)}</ul>
                )
              ) : busy || !answer.canned ? <p className="muted"><span className="typing"><i /><i /><i /></span> Đang tra cứu căn cứ...</p> : (
                <>
                  {answer.mode === "explain" && <p>{answer.canned.text}</p>}
                  <div className="citations"><strong className="small">Căn cứ (bấm để xem nguồn)</strong>{answer.canned.citations.length === 0 ? <p className="muted small">Chưa tìm thấy căn cứ trong dữ liệu hiện có.</p> : answer.canned.citations.map((c, i) => <CitationCard key={c.unitId ?? c.label} c={c} index={c.unitId ? i + 1 : undefined} />)}</div>
                  {relatedClauses.length > 0 && <p className="small muted">Điều khoản liên quan đã được tô nhẹ: {relatedClauses.map((c) => c.title.split(".")[0]).join(", ")}.</p>}
                </>
              )}
              <Disclaimer />
            </div>
          )}
        </aside>
      </div>
    </div>
  );

}
