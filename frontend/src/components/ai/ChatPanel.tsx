import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ChatBubble from "../common/ChatBubble";
import UpgradePrompt from "../common/UpgradePrompt";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import QuotaBar from "./QuotaBar";
import { api } from "../../api";
import { ApiError } from "../../api/client";
import { uid } from "../../lib/format";
import { starterQuestions } from "../../data/chat";
import { useApp } from "../../state/context";
import type { ChatMessage } from "../../types";

export default function ChatPanel({ initialQuestion }: { initialQuestion: string }) {
  const app = useApp();
  const navigate = useNavigate();
  const [input, setInput] = useState(initialQuestion);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const out = app.questionsLeft === 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [app.chat.length, busy]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    if (!app.user) { navigate(`/dang-nhap?next=${encodeURIComponent(`/ai?q=${encodeURIComponent(q)}`)}`); return; }
    if (!app.consumeQuestion()) return;
    setInput("");
    setFailed(null);
    app.setChat((p) => [...p, { id: uid("u"), role: "user", text: q }]);
    setBusy(true);
    try {
      const a = await api.ask(q);
      const m: ChatMessage = { id: uid("a"), role: "assistant", text: a.text, citations: a.citations, followUps: a.followUps, suggestLawyer: a.suggestLawyer, notice: a.notice, sample: a.source === "mock" };
      app.setChat((p) => [...p, m]);
      app.setLegalContext({ topic: q, summary: a.text.slice(0, 220) });
      if (a.quota) app.syncUsage(a.quota.limit - a.quota.left);
    } catch (e) {
      if (e instanceof ApiError && e.code === "quota_exceeded") app.syncUsage(app.limit);
      else if (e instanceof ApiError && e.status === 429) app.setChat((p) => [...p, { id: uid("a"), role: "assistant", text: e.message }]);
      else setFailed(q);
    } finally {
      setBusy(false);
    }
  };

  const grow = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => grow(inputRef.current), [input]);

  return (
    <div className="cgpt" role="tabpanel" id="panel-chat" aria-labelledby="tab-chat">
      <div className="cgpt-top">
        <QuotaBar />
        {app.chat.length > 0 && <Button variant="ghost" icon="add_comment" onClick={() => app.setChat(() => [])}>Cuộc trò chuyện mới</Button>}
      </div>
      <div className="cgpt-log" role="log" aria-live="polite" aria-label="Cuộc trò chuyện">
        {app.chat.length === 0 && !busy && (
          <div className="cgpt-empty">
            <span className="cgpt-logo" aria-hidden="true"><Icon name="balance" size={36} /></span>
            <h2>Bạn muốn hỏi điều gì hôm nay?</h2>
            <p className="muted">Hỏi bằng lời thường. Câu trả lời luôn kèm căn cứ để bạn tự kiểm chứng.</p>
            <div className="cgpt-starters">
              {starterQuestions.slice(0, 4).map((s) => (
                <button key={s} type="button" className="cgpt-starter" disabled={out} onClick={() => send(s)}><Icon name="arrow_outward" size={20} /><span>{s}</span></button>
              ))}
            </div>
          </div>
        )}
        {app.chat.map((m) => <ChatBubble key={m.id} m={m} onFollowUp={out ? undefined : send} />)}
        {busy && <div className="bubble bubble--bot"><span className="bubble-avatar" aria-hidden="true"><Icon name="balance" size={20} /></span><div className="bubble-body"><span className="typing" aria-label="Đang trả lời"><i /><i /><i /></span></div></div>}
        {failed && (
          <div className="bubble bubble--bot"><span className="bubble-avatar" aria-hidden="true"><Icon name="error" size={20} /></span><div className="bubble-body"><p>Không gửi được câu hỏi do lỗi mạng.</p><Button variant="secondary" icon="refresh" onClick={() => send(failed)}>Thử lại</Button></div></div>
        )}
        <div ref={endRef} />
      </div>
      <div className="cgpt-dock">
        {out && <div style={{ marginBottom: 12 }}><UpgradePrompt compact title="Bạn đã dùng hết lượt hỏi hôm nay" desc="Còn 0 câu hôm nay. Lượt hỏi được làm mới vào ngày mai, hoặc nâng cấp gói để có thêm lượt hỏi mỗi ngày." /></div>}
        <form className="chat-form" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
          <label className="sr-only" htmlFor="chat-input">Câu hỏi của bạn</label>
          <textarea id="chat-input" ref={inputRef} rows={1} value={input} onChange={(e) => setInput(e.target.value)} disabled={out || busy}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); } }}
            placeholder={out ? "Đã hết lượt hôm nay" : "Nhập câu hỏi pháp luật của bạn"} />
          <button type="submit" className="chat-send" disabled={out || busy || !input.trim()} aria-label="Gửi câu hỏi"><Icon name="arrow_upward" size={24} /></button>
        </form>
        <p className="small muted cgpt-note">Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.</p>
      </div>
    </div>
  );
}
