import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Badge, Button, Card, Row, Small } from "./ui";
import Icon from "./Icon";
import { color, font, space } from "../theme";
import { fmtDate } from "../shared/lib/format";
import type { Reminder } from "../shared/lib/reminders";
import { useApp } from "../shared/state/context";

const label = (r: Reminder) => (r.level === "overdue" ? `Quá hạn ${-r.daysLeft} ngày` : r.level === "today" ? "Hôm nay" : r.daysLeft === 1 ? "Ngày mai" : `Còn ${r.daysLeft} ngày`);
const tone = (r: Reminder) => (r.level === "overdue" || r.level === "today" ? "danger" : r.level === "due" ? "warn" : "neutral");

/** Danh sách mốc sắp đến hạn theo cài đặt nhắc. */
export default function Reminders({ items }: { items: Reminder[] }) {
  const app = useApp();
  const router = useRouter();
  return (
    <View style={{ gap: space[3] }}>
      {items.map((r) => (
        <Card key={r.key} style={{ gap: space[2], borderLeftWidth: r.level === "soon" ? 1 : 4, borderLeftColor: r.level === "soon" ? color.line : color.emerald }}>
          <Row><Icon name={r.level === "overdue" ? "event_busy" : "alarm"} size={22} tint={color.navy} /><Badge tone={tone(r)}>{label(r)}</Badge><Small>{fmtDate(r.milestone.date)}</Small></Row>
          <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.navy }}>{r.milestone.label}</Text>
          <Small>Hợp đồng: {r.contractName}</Small>
          <Button title="Xem hợp đồng" variant="secondary" onPress={() => router.push(`/contract/${r.contractId}` as never)} />
          <Button title="Đánh dấu đã xử lý" icon="task_alt" variant="ghost" onPress={() => {
            const c = app.contracts.find((x) => x.id === r.contractId);
            if (c) app.updateContract(c.id, { milestones: c.milestones.map((m) => (m.id === r.milestone.id ? { ...m, done: true } : m)) });
          }} />
        </Card>
      ))}
    </View>
  );
}
