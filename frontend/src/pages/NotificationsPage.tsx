import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import AsyncView from "../components/common/AsyncView";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Badge from "../components/ui/Badge";
import Icon from "../components/ui/Icon";
import Chip from "../components/ui/Chip";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { fmtDate } from "../lib/format";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";
import { DEMO } from "../api/client";
import { docById } from "../data/documents";
import ReminderList from "../components/contracts/ReminderList";
import { computeReminders } from "../lib/reminders";

function ServerNotifications() {
  const { data, loading, error, retry } = useAsync(() => api.notifications(), "server-notifs");
  const [read, setRead] = useState<number[]>([]);
  const mark = (id: number) => { setRead((r) => [...r, id]); void api.readNotification(id).catch(() => undefined); };
  const kindLabel = { reminder: "Nhắc hạn", law_alert: "Cảnh báo luật mới", system: "Hệ thống" } as const;
  return (
    <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Chưa có thông báo", description: "Nhắc hạn hợp đồng và cảnh báo khi có văn bản pháp luật mới ảnh hưởng sẽ hiện ở đây." }}>
      {(items) => (
        <div className="list">
          {items.map((n) => {
            const isRead = n.read || read.includes(n.id);
            const unitUrl = typeof n.data.unitUrl === "string" ? n.data.unitUrl : null;
            return (
              <article key={n.id} className={`notice ${isRead ? "" : "is-unread"}`}>
                <Icon name={n.kind === "reminder" ? "alarm" : "notifications_active"} size={28} />
                <div className="notice-body">
                  <div className="row"><Badge tone={n.kind === "law_alert" ? "warn" : "brand"}>{kindLabel[n.kind]}</Badge><span className="muted small">{fmtDate(n.createdAt)}</span>
                    {n.relevance !== null && <Badge tone="neutral">{`Mức liên quan ${n.relevance.toFixed(2)}`}</Badge>}{!isRead && <Badge tone="brand">Mới</Badge>}</div>
                  <h3>{n.title}</h3>
                  <p style={{ margin: 0 }}>{n.body}</p>
                  <div className="row">
                    {n.link && <Link className="ui-btn ui-btn--primary" to={n.link} onClick={() => mark(n.id)}>{n.kind === "law_alert" ? "Xem điều khoản bị ảnh hưởng" : "Xem hợp đồng"}</Link>}
                    {unitUrl && <Link className="ui-btn ui-btn--secondary" to={unitUrl} onClick={() => mark(n.id)}>Xem văn bản mới</Link>}
                    {n.kind === "law_alert" && <Link className="ui-btn ui-btn--ghost" to={`/ai?q=${encodeURIComponent(`${n.title}. Tôi nên làm gì?`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về thay đổi này</Link>}
                    {!isRead && <button type="button" className="ui-btn ui-btn--ghost" onClick={() => mark(n.id)}>Đánh dấu đã đọc</button>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AsyncView>
  );
}

export default function NotificationsPage() {
  const app = useApp();
  const [only, setOnly] = useState(false);
  const { data, loading, error, retry } = useAsync(() => api.listAlerts(), "alerts");
  const allowed = canUse(app.plan, "contractAlerts");
  const shown = data?.filter((a) => !only || !app.readAlerts.includes(a.id));
  const reminders = computeReminders(app.contracts, app.reminders.days);
  const tone = { "Cao": "danger", "Trung bình": "warn", "Thấp": "neutral" } as const;
  return (
    <main>
      <PageHead title="Thông báo" desc="Nhắc hạn hợp đồng và cảnh báo khi văn bản pháp luật mới có thể ảnh hưởng đến hợp đồng bạn đang lưu." crumbs={[{ label: "Thông báo" }]} />
      <div className="container page-body">
        {!allowed ? <UpgradePrompt title="Cảnh báo luật mới theo hợp đồng là tính năng Premium" desc="Nâng cấp để được báo khi có văn bản mới ảnh hưởng đến từng điều khoản trong hợp đồng của bạn." /> : (
          !DEMO && app.user ? <ServerNotifications /> : <div className="stack">
            <section className="stack-sm" aria-label="Nhắc hạn hợp đồng">
              <h2 style={{ margin: 0 }}>Nhắc hạn hợp đồng</h2>
              <p className="muted small" style={{ margin: 0 }}>Theo cài đặt nhắc của bạn ({app.reminders.days.length ? `trước ${app.reminders.days.join(", ")} ngày` : "chưa chọn mốc nhắc"}). <Link to="/tai-khoan">Đổi cài đặt</Link></p>
              {reminders.length === 0 ? <p className="muted">Không có mốc nào sắp đến hạn trong 30 ngày tới.</p> : <ReminderList items={reminders} />}
            </section>
            <h2 style={{ margin: "16px 0 0" }}>Cảnh báo luật mới</h2>
            <div className="row"><Badge tone="neutral">Dữ liệu minh hoạ: thông báo cố định gắn với hợp đồng thuê nhà mẫu</Badge><span className="spacer" /><Chip active={only} onClick={() => setOnly(!only)}>Chỉ chưa đọc</Chip></div>
            <AsyncView loading={loading} error={error} data={shown} retry={retry} empty={{ title: "Không có thông báo", description: "Khi có văn bản mới ảnh hưởng đến hợp đồng của bạn, thông báo sẽ hiện ở đây." }}>
              {(items) => (
                <div className="list">
                  {items.map((a) => {
                    const read = app.readAlerts.includes(a.id);
                    const doc = docById(a.docId);
                    return (
                      <article key={a.id} className={`notice ${read ? "" : "is-unread"}`}>
                        <Icon name="notifications_active" size={28} />
                        <div className="notice-body">
                          <div className="row"><Badge tone={tone[a.level]}>Mức ảnh hưởng: {a.level}</Badge><span className="muted small">{fmtDate(a.date)}</span>{!read && <Badge tone="brand">Mới</Badge>}</div>
                          <h3>{a.title}</h3>
                          <p style={{ margin: 0 }}>{a.detail}</p>
                          {doc && <p className="muted small" style={{ margin: 0 }}>Văn bản: <Link to={`/van-ban/xem/${doc.id}`}>{doc.title}</Link> ({doc.number})</p>}
                          <p className="muted small" style={{ margin: 0 }}>Điều khoản bị ảnh hưởng: {a.clauseLabel}</p>
                          <div className="row">
                            <Link className="ui-btn ui-btn--primary" to={`/ai?tab=reader&contract=${a.contractId}&clause=${a.clauseId}`} onClick={() => app.markAlertRead(a.id)}>Xem điều khoản bị ảnh hưởng</Link>
                            <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(`${a.title}. Tôi nên làm gì?`)}`} onClick={() => app.markAlertRead(a.id)}><Icon name="smart_toy" size={20} /> Hỏi AI về thay đổi này</Link>
                            {!read && <button type="button" className="ui-btn ui-btn--ghost" onClick={() => app.markAlertRead(a.id)}>Đánh dấu đã đọc</button>}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </AsyncView>
          </div>
        )}
      </div>
    </main>
  );
}
