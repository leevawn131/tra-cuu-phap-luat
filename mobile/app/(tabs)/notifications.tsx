import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import Async from "../../src/components/Async";
import Reminders from "../../src/components/Reminders";
import { computeReminders } from "../../src/shared/lib/reminders";
import { Badge, Button, Card, H3, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { api } from "../../src/api";
import { DEMO } from "../../src/api/auth";
import { notificationsApi } from "../../src/api/ai";
import { useAsync } from "../../src/hooks/useAsync";
import { docById } from "../../src/shared/data/documents";
import { fmtDate } from "../../src/shared/lib/format";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";
import { color, space } from "../../src/theme";

export default function Notifications() {
  const app = useApp();
  const router = useRouter();
  const { data, loading, error, retry } = useAsync(() => api.listAlerts(), "alerts");
  const real = useAsync(() => (DEMO ? Promise.resolve([]) : notificationsApi.list().then((l) => l.filter((n) => n.kind === "law_alert"))), `server-alerts-${app.user?.email ?? ""}`);
  const reminders = computeReminders(app.contracts, app.reminders.days);
  const tone = { "Cao": "danger", "Trung bình": "warn", "Thấp": "neutral" } as const;
  return (
    <Screen back={false} title="Thông báo" onRefresh={retry}>
      {!canUse(app.plan, "contractAlerts") ? <Upgrade title="Cảnh báo luật mới theo hợp đồng là tính năng Premium" desc="Nâng cấp để được báo khi có văn bản mới ảnh hưởng đến từng điều khoản trong hợp đồng của bạn." /> : (
        <View style={{ gap: space[3] }}>
          <H3>Nhắc hạn hợp đồng</H3>
          <Muted>Theo cài đặt nhắc của bạn ({app.reminders.days.length ? `trước ${app.reminders.days.join(", ")} ngày` : "chưa chọn mốc nhắc"}).</Muted>
          {reminders.length === 0 ? <Muted>Không có mốc nào sắp đến hạn trong 30 ngày tới.</Muted> : <Reminders items={reminders} />}
          <H3>Cảnh báo luật mới</H3>
          {!DEMO && <Async loading={real.loading} error={real.error} data={real.data} retry={real.retry} empty={{ title: "Chưa có cảnh báo từ máy chủ", desc: "Cảnh báo chỉ được tạo khi kho văn bản có thay đổi liên quan đến điều khoản trong hợp đồng của bạn." }}>
            {(items) => items.map((n) => (
              <Card key={n.id} style={{ gap: space[2], borderLeftWidth: n.read ? 1 : 4, borderLeftColor: n.read ? color.line : color.emerald }}>
                <Row>{n.data.level && <Badge tone={tone[n.data.level]}>{`Mức ảnh hưởng: ${n.data.level}`}</Badge>}<Small>{fmtDate(n.createdAt)}</Small>{!n.read && <Badge tone="brand">Mới</Badge>}</Row>
                <H3>{n.title}</H3>
                <Muted>{n.body}</Muted>
                {n.data.contractId && <Button title="Xem điều khoản bị ảnh hưởng" onPress={() => { void notificationsApi.read(n.id); router.push(`/ai?tab=reader&contract=${n.data.contractId}&clause=${n.data.clauseId ?? ""}` as never); }} />}
                <Button title="Hỏi AI về thay đổi này" icon="smart_toy" variant="secondary" onPress={() => { void notificationsApi.read(n.id); router.push(`/ai?q=${encodeURIComponent(`${n.title}. Tôi nên làm gì?`)}` as never); }} />
              </Card>
            ))}
          </Async>}
          <SampleTag />
          <Muted>Ví dụ: thông báo cố định gắn với hợp đồng thuê nhà mẫu.</Muted>
          <Async loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có thông báo", desc: "Khi có văn bản mới ảnh hưởng đến hợp đồng của bạn, thông báo sẽ hiện ở đây." }}>
            {(items) => items.map((a) => {
              const read = app.readAlerts.includes(a.id);
              const doc = docById(a.docId);
              return (
                <Card key={a.id} style={{ gap: space[2], borderLeftWidth: read ? 1 : 4, borderLeftColor: read ? color.line : color.emerald }}>
                  <Row><Badge tone={tone[a.level]}>{`Mức ảnh hưởng: ${a.level}`}</Badge><Small>{fmtDate(a.date)}</Small>{!read && <Badge tone="brand">Mới</Badge>}</Row>
                  <H3>{a.title}</H3>
                  <Muted>{a.detail}</Muted>
                  {doc && <Small>Văn bản: {doc.title} ({doc.number})</Small>}
                  <Small>Điều khoản bị ảnh hưởng: {a.clauseLabel}</Small>
                  <Button title="Xem điều khoản bị ảnh hưởng" onPress={() => { app.markAlertRead(a.id); router.push(`/ai?tab=reader&contract=${a.contractId}&clause=${a.clauseId}` as never); }} />
                  <Button title="Hỏi AI về thay đổi này" icon="smart_toy" variant="secondary" onPress={() => { app.markAlertRead(a.id); router.push(`/ai?q=${encodeURIComponent(`${a.title}. Tôi nên làm gì?`)}` as never); }} />
                </Card>
              );
            })}
          </Async>
        </View>
      )}
    </Screen>
  );
}
