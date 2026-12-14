import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import { useQueryParam } from "../hooks/useQueryParam";
import { allLawyers } from "../lib/lawyers";
import { fmtDateTime, uid } from "../lib/format";
import { useApp } from "../state/context";

export default function ConsultationsPage() {
  const app = useApp();
  const [open, setOpen] = useQueryParam("open");
  const [text, setText] = useState("");
  const current = app.consultations.find((c) => c.id === open) ?? app.consultations[0];

  const send = () => {
    if (!current || !text.trim()) return;
    const id = current.id;
    app.addMessage(id, { id: uid("m"), from: "user", text: text.trim(), at: new Date().toISOString() });
    setText("");
    setTimeout(() => app.addMessage(id, { id: uid("m"), from: "lawyer", text: "Phản hồi minh hoạ: Tôi đã nhận được thông tin. Tôi sẽ xem tài liệu và trao đổi chi tiết hơn với bạn.", at: new Date().toISOString() }), 1200);
  };

  return (
    <main>
      <PageHead title="Lịch tư vấn của tôi" desc="Xem lịch hẹn, trao đổi với luật sư và lưu lại nội dung tư vấn." crumbs={[{ label: "Hỗ trợ pháp lý", to: "/ho-tro/luat-su" }, { label: "Lịch tư vấn của tôi" }]} />
      <div className="container page-body">
        {app.consultations.length === 0 ? (
          <EmptyState icon="event_busy" title="Bạn chưa có lịch tư vấn nào" description="Gửi câu hỏi hoặc đặt lịch với một luật sư để bắt đầu." action={<Link className="ui-btn ui-btn--primary" to="/ho-tro/hoi-luat-su">Hỏi luật sư</Link>} />
        ) : (
          <div className="split split--wide-aside" style={{ gridTemplateColumns: "minmax(0, 320px) minmax(0, 1fr)" }}>
            <ul className="stack-sm" style={{ listStyle: "none", margin: 0, padding: 0 }} aria-label="Danh sách tư vấn">
              {app.consultations.map((c) => {
                const l = allLawyers.find((x) => x.id === c.lawyerId);
                return (
                  <li key={c.id}>
                    <button type="button" className="ui-card" style={{ width: "100%", textAlign: "left", cursor: "pointer", borderColor: c.id === current?.id ? "var(--c-emerald)" : undefined }} aria-current={c.id === current?.id} onClick={() => setOpen(c.id)}>
                      <div className="row"><Badge tone={c.kind === "booking" ? "brand" : "neutral"}>{c.kind === "booking" ? "Lịch hẹn" : "Câu hỏi"}</Badge><Badge tone="ok">{c.status}</Badge>{c.priority && <Badge tone="warn">Ưu tiên</Badge>}</div>
                      <strong>{c.topic}</strong>
                      <div className="muted small">{l?.name ?? "Luật sư"}</div>
                      {c.when && <div className="small"><Icon name="event" size={16} /> {fmtDateTime(c.when)}</div>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {current && (
              <div className="ui-card stack" aria-live="polite">
                <div className="row"><h2 style={{ margin: 0 }}>{current.topic}</h2><span className="spacer" />
                  <Button variant={current.saved ? "secondary" : "ghost"} icon={current.saved ? "bookmark_added" : "bookmark_add"} onClick={() => app.toggleSaved(current.id)}>{current.saved ? "Đã lưu nội dung" : "Lưu nội dung tư vấn"}</Button></div>
                <p className="muted small" style={{ margin: 0 }}>{allLawyers.find((x) => x.id === current.lawyerId)?.name} {current.when ? `| Lịch hẹn: ${fmtDateTime(current.when)}` : ""}</p>
                {current.summary && <p className="notice" style={{ margin: 0 }}><Icon name="summarize" /> {current.summary}</p>}
                <div className="stack-sm" style={{ maxHeight: 360, overflowY: "auto" }}>
                  {current.messages.map((m) => <div key={m.id} className={`msg msg--${m.from}`}><p>{m.text}</p><small>{fmtDateTime(m.at.replace("Z", ""))}</small></div>)}
                </div>
                <form className="chat-form" style={{ padding: 0, border: 0 }} onSubmit={(e) => { e.preventDefault(); send(); }}>
                  <label className="sr-only" htmlFor="consult-input">Tin nhắn</label>
                  <input id="consult-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập tin nhắn cho luật sư" />
                  <Button type="submit" icon="send" disabled={!text.trim()}>Gửi</Button>
                </form>
                <Disclaimer />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
