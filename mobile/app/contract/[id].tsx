import { useState } from "react";
import { Modal, Pressable, Share, Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { Timeline } from "../../src/components/Lists";
import { Badge, Button, Card, Chip, Empty, Field, H2, H3, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { contractStatus, contractToTxt } from "../../src/shared/lib/contract";
import { addDays, fmtDate, uid } from "../../src/shared/lib/format";
import { sampleAlerts } from "../../src/shared/data/contracts";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";
import { color, font, radius, space, TAP } from "../../src/theme";

export default function ContractDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const c = app.contracts.find((x) => x.id === id);
  const [modal, setModal] = useState<"" | "delete" | "renew">("");
  const [months, setMonths] = useState("12");
  const [notes, setNotes] = useState<string | null>(null);
  if (!canUse(app.plan, "myContracts")) return <Screen title="Hợp đồng"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để xem và quản lý hợp đồng của bạn." /></Screen>;
  if (!c) return <Screen title="Hợp đồng"><Empty icon="search_off" title="Không tìm thấy hợp đồng" action={<Button title="Về danh sách" onPress={() => router.replace("/my-contracts")} />} /></Screen>;
  const s = contractStatus(c);
  const toggleDone = (mid: string) => app.updateContract(c.id, { milestones: c.milestones.map((m) => (m.id === mid ? { ...m, done: !m.done } : m)) });
  const renew = () => {
    const end = addDays(c.endDate, Number(months) * 30);
    app.updateContract(c.id, { endDate: end, terminated: false, milestones: [...c.milestones.map((m) => (m.kind === "expire" ? { ...m, done: true } : m)), { id: uid("m"), label: `Hết hạn sau gia hạn ${months} tháng`, date: end, kind: "expire" as const }] });
    setModal("");
  };
  const alerts = sampleAlerts.filter((a) => a.contractId === c.id);
  return (
    <Screen title={c.name}>
      <Row><Badge tone={s.tone}>{s.label}</Badge><Badge tone="brand">{c.kind}</Badge>{c.sample && <SampleTag />}</Row>
      <Card style={{ gap: space[1] }}><H2>Thông tin chính</H2><Muted>{c.parties}</Muted><Small>Bắt đầu: {fmtDate(c.startDate)} | Hết hạn: {fmtDate(c.endDate)}</Small><Small>Gia hạn: {c.renewNote || "Chưa thiết lập"}</Small></Card>
      <Card style={{ gap: space[3] }}>
        <H2>Dòng thời gian các mốc</H2>
        <Timeline items={c.milestones} />
        {[...c.milestones].filter((m) => m.kind !== "start").sort((a, b) => a.date.localeCompare(b.date)).map((m) => (
          <View key={m.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
            <Text style={{ flex: 1, fontFamily: font.regular, color: color.ink }}>{m.label} ({fmtDate(m.date)})</Text>
            <Switch accessibilityLabel={`Đã xử lý: ${m.label}`} value={!!m.done} onValueChange={() => toggleDone(m.id)} trackColor={{ true: color.emerald }} />
          </View>
        ))}
      </Card>
      {c.clauses.length > 0 && (
        <Card style={{ gap: space[3] }}>
          <H2>Nội dung hợp đồng</H2>
          {c.clauses.map((cl) => (
            <View key={cl.id} style={{ gap: 4 }}>
              <H3>{cl.title}</H3><Muted>{cl.text}</Muted>
              <Button title="Hỏi AI về điều khoản này" icon="smart_toy" variant="ghost" onPress={() => router.push(`/ai?tab=reader&contract=${c.id}&clause=${cl.id}` as never)} />
            </View>
          ))}
        </Card>
      )}
      <Card style={{ gap: space[2] }}>
        <H2>Ghi chú</H2>
        <Field label="Ghi chú của bạn" value={notes ?? c.notes ?? ""} onChangeText={setNotes} multiline />
        <Button title="Lưu ghi chú" icon="save" variant="secondary" disabled={notes === null || notes === (c.notes ?? "")} onPress={() => { app.updateContract(c.id, { notes: notes ?? "" }); setNotes(null); }} />
      </Card>
      {c.keyClauses.length > 0 && <Card style={{ gap: space[1] }}><H2>Điều khoản quan trọng</H2>{c.keyClauses.map((k) => <Muted key={k}>• {k}</Muted>)}</Card>}
      {alerts.length > 0 && <Card style={{ gap: space[2] }}><H2>Cảnh báo luật mới</H2>{alerts.map((a) => <Muted key={a.id}>• {a.title}</Muted>)}<SampleTag /></Card>}
      <View style={{ gap: space[2] }}>
        <Button title="Chỉnh sửa" icon="edit" onPress={() => router.push(`/contract/edit?id=${c.id}` as never)} />
        {c.clauses.length > 0 && <Button title="Đọc và bôi đen để hỏi" icon="text_select_start" onPress={() => router.push(`/ai?tab=reader&contract=${c.id}` as never)} />}
        <Button title="Hỏi AI về điều khoản" icon="smart_toy" variant="secondary" onPress={() => router.push(`/ai?q=${encodeURIComponent(`Tôi cần lưu ý gì trong ${c.name}?`)}` as never)} />
        <Button title="Gia hạn hợp đồng" icon="autorenew" variant="secondary" onPress={() => setModal("renew")} />
        <Button title={c.terminated ? "Mở lại hợp đồng" : "Đánh dấu đã chấm dứt"} icon={c.terminated ? "undo" : "task_alt"} variant="ghost" onPress={() => app.updateContract(c.id, { terminated: !c.terminated })} />
        <Button title="Chia sẻ hoặc lưu bản văn bản" icon="share" variant="ghost" onPress={() => void Share.share({ message: contractToTxt(c) })} />
        <Button title="Xoá hợp đồng" icon="delete" variant="ghost" onPress={() => setModal("delete")} />
      </View>
      <Modal visible={modal !== ""} transparent animationType="fade" onRequestClose={() => setModal("")}>
        <Pressable accessibilityLabel="Đóng" onPress={() => setModal("")} style={{ flex: 1, backgroundColor: color.overlay, justifyContent: "center", padding: space[4] }}>
          <Pressable style={{ backgroundColor: color.white, borderRadius: radius.lg, padding: space[4], gap: space[3] }}>
            {modal === "delete" ? (
              <>
                <H2>Xoá hợp đồng</H2>
                <Muted>Bạn chắc chắn muốn xoá “{c.name}”? Các mốc nhắc hạn của hợp đồng này cũng bị xoá.</Muted>
                <Button title="Xoá" variant="danger" onPress={() => { app.removeContract(c.id); setModal(""); router.replace("/my-contracts"); }} />
                <Button title="Giữ lại" variant="ghost" onPress={() => setModal("")} />
              </>
            ) : (
              <>
                <H2>Gia hạn hợp đồng</H2>
                <Muted>Hiện hết hạn ngày {fmtDate(c.endDate)}. Chọn thời gian gia hạn thêm.</Muted>
                <Row>{["3", "6", "12", "24"].map((m) => <Chip key={m} label={`${m} tháng`} active={months === m} onPress={() => setMonths(m)} />)}</Row>
                <Small>Ngày hết hạn mới: {fmtDate(addDays(c.endDate, Number(months) * 30))}</Small>
                <Button title="Gia hạn" onPress={renew} />
                <Button title="Huỷ" variant="ghost" onPress={() => setModal("")} />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
