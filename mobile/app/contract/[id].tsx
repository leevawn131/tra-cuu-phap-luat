import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { Timeline } from "../../src/components/Lists";
import { Badge, Button, Card, Empty, H2, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { contractStatus } from "../../src/shared/lib/contract";
import { fmtDate } from "../../src/shared/lib/format";
import { sampleAlerts } from "../../src/shared/data/contracts";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";
import { space } from "../../src/theme";

export default function ContractDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const c = app.contracts.find((x) => x.id === id);
  if (!canUse(app.plan, "myContracts")) return <Screen title="Hợp đồng"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để xem và quản lý hợp đồng của bạn." /></Screen>;
  if (!c) return <Screen title="Hợp đồng"><Empty icon="search_off" title="Không tìm thấy hợp đồng" action={<Button title="Về danh sách" onPress={() => router.replace("/my-contracts")} />} /></Screen>;
  const s = contractStatus(c);
  const alerts = sampleAlerts.filter((a) => a.contractId === c.id);
  return (
    <Screen title={c.name}>
      <Row><Badge tone={s.tone}>{s.label}</Badge><Badge tone="brand">{c.kind}</Badge>{c.sample && <SampleTag />}</Row>
      <Card style={{ gap: space[1] }}><H2>Thông tin chính</H2><Muted>{c.parties}</Muted><Small>Bắt đầu: {fmtDate(c.startDate)} | Hết hạn: {fmtDate(c.endDate)}</Small><Small>Gia hạn: {c.renewNote || "Chưa thiết lập"}</Small></Card>
      <Card style={{ gap: space[3] }}><H2>Dòng thời gian các mốc</H2><Timeline items={c.milestones} /></Card>
      {c.keyClauses.length > 0 && <Card style={{ gap: space[1] }}><H2>Điều khoản quan trọng</H2>{c.keyClauses.map((k) => <Muted key={k}>• {k}</Muted>)}</Card>}
      {alerts.length > 0 && <Card style={{ gap: space[2] }}><H2>Cảnh báo luật mới</H2>{alerts.map((a) => <Muted key={a.id}>• {a.title}</Muted>)}<SampleTag /></Card>}
      <View style={{ gap: space[2] }}>
        {c.clauses.length > 0 && <Button title="Đọc và bôi đen để hỏi" icon="text_select_start" onPress={() => router.push(`/ai?tab=reader&contract=${c.id}` as never)} />}
        <Button title="Hỏi AI về điều khoản" icon="smart_toy" variant="secondary" onPress={() => router.push(`/ai?q=${encodeURIComponent(`Tôi cần lưu ý gì trong ${c.name}?`)}` as never)} />
        {!c.sample && <Button title="Xoá hợp đồng" icon="delete" variant="ghost" onPress={() => { app.removeContract(c.id); router.replace("/my-contracts"); }} />}
      </View>
    </Screen>
  );
}
