import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Badge, Card, Muted, Row, SampleTag, Small } from "./ui";
import Icon from "./Icon";
import { color, font, space } from "../theme";
import { contractStatus } from "../shared/lib/contract";
import { fmtDate, daysUntil } from "../shared/lib/format";
import type { LegalDoc, Lawyer, Milestone, NewsItem, UserContract } from "../shared/types";

const title = { fontFamily: font.semibold, fontSize: 16, lineHeight: 22, color: color.navy } as const;

export function DocItem({ d }: { d: LegalDoc }) {
  const router = useRouter();
  const tone = d.status === "Còn hiệu lực" ? "ok" : d.status === "Hết hiệu lực" ? "danger" : "warn";
  return (
    <Card onPress={() => router.push(`/documents/${d.id}` as never)} style={{ gap: space[2] }}>
      <Row><Badge tone={tone}>{d.status}</Badge><Badge tone="brand">{d.kind}</Badge>{d.sample && <SampleTag />}{d.isNew && <Badge tone="warn">Mới</Badge>}</Row>
      <Text style={title}>{d.title}</Text>
      <Muted style={{ fontSize: 14 }}>{d.summary}</Muted>
      <Small>{d.number} | {d.issuer} | Hiệu lực từ {fmtDate(d.effectiveDate)}</Small>
    </Card>
  );
}

export function NewsItemCard({ n }: { n: NewsItem }) {
  const router = useRouter();
  return (
    <Card onPress={() => router.push(`/news/${n.id}` as never)} style={{ gap: space[1] }}>
      <Row><Badge tone="brand">{n.category}</Badge><Small>{fmtDate(n.date)}</Small></Row>
      <Text style={title}>{n.title}</Text>
      <Muted style={{ fontSize: 14 }}>{n.summary}</Muted>
    </Card>
  );
}

export function LawyerItem({ l }: { l: Lawyer }) {
  const router = useRouter();
  return (
    <Card onPress={() => router.push(`/lawyers/${l.id}` as never)} style={{ gap: space[2] }}>
      <Row>{l.ad && <Badge tone="warn">Quảng cáo</Badge>}{l.sample && <SampleTag />}</Row>
      <Row style={{ flexWrap: "nowrap", gap: space[3] }}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color.emerald100, alignItems: "center", justifyContent: "center" }}><Icon name="person" size={28} tint={color.emerald700} /></View>
        <View style={{ flex: 1 }}><Text style={title}>{l.name}</Text><Small>{l.area} | {l.years} năm kinh nghiệm</Small></View>
      </Row>
      <Row>{l.fields.map((f) => <Badge key={f} tone="brand">{f}</Badge>)}</Row>
      <Small>{l.reviews ? `Đánh giá ${l.rating} (${l.reviews} lượt)` : "Chưa có đánh giá"}</Small>
    </Card>
  );
}

export function ContractItem({ c }: { c: UserContract }) {
  const router = useRouter();
  const s = contractStatus(c);
  return (
    <Card onPress={() => router.push(`/contract/${c.id}` as never)} style={{ gap: space[1] }}>
      <Row><Badge tone={s.tone}>{s.label}</Badge><Badge tone="brand">{c.kind}</Badge>{c.sample && <SampleTag />}</Row>
      <Text style={title}>{c.name}</Text>
      <Small>{c.parties}</Small>
      <Small>Hết hạn: {fmtDate(c.endDate)}</Small>
    </Card>
  );
}

const mIcon: Record<Milestone["kind"], string> = { start: "flag", payment: "payments", expire: "event_busy", renew: "autorenew" };
export function Timeline({ items }: { items: Milestone[] }) {
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <View style={{ gap: space[3] }}>
      {sorted.map((m) => {
        const d = daysUntil(m.date);
        const tone = d < 0 ? "neutral" : d <= 7 ? "danger" : d <= 30 ? "warn" : "ok";
        return (
          <View key={m.id} style={{ flexDirection: "row", gap: space[3] }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: d < 0 ? color.surface2 : color.emerald100, alignItems: "center", justifyContent: "center" }}><Icon name={mIcon[m.kind]} size={18} tint={d < 0 ? color.muted : color.emerald700} /></View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: font.semibold, fontSize: 15, color: color.ink }}>{m.label}</Text>
              <Row><Small>{fmtDate(m.date)}</Small><Badge tone={tone}>{d < 0 ? "Đã qua" : d === 0 ? "Hôm nay" : `Còn ${d} ngày`}</Badge></Row>
            </View>
          </View>
        );
      })}
    </View>
  );
}
