import { useState } from "react";
import { View } from "react-native";
import { Badge, Button, Card, Chip, Field, H2, Muted, Row, T } from "./ui";
import { MILESTONE_KINDS } from "../shared/lib/reminders";
import { clausesToText, textToClauses } from "../shared/lib/contract";
import { uid } from "../shared/lib/format";
import type { Milestone, UserContract } from "../shared/types";
import { color, space } from "../theme";

type Draft = Omit<UserContract, "id" | "clauses"> & { text: string };

/** Biểu mẫu thêm và sửa hợp đồng: thông tin chính, mốc nhắc hạn, điều khoản quan trọng, nội dung. */
export default function ContractForm({ initial, uncertain = [], submitLabel, onSubmit, onCancel }: {
  initial: UserContract; uncertain?: string[]; submitLabel: string; onSubmit: (c: UserContract) => void; onCancel: () => void;
}) {
  const [f, setF] = useState<Draft>({ ...initial, text: clausesToText(initial.clauses) });
  const [keys, setKeys] = useState(initial.keyClauses.join("\n"));
  const [touched, setTouched] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((s) => ({ ...s, [k]: v }));
  const setMs = (id: string, p: Partial<Milestone>) => set("milestones", f.milestones.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const flag = (k: string) => (uncertain.includes(k) ? <Badge tone="warn">Cần kiểm tra</Badge> : null);
  const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const errs = {
    name: !f.name.trim() ? "Hãy nhập tên hợp đồng" : "",
    start: !isDate(f.startDate) ? "Nhập ngày dạng YYYY-MM-DD" : "",
    end: !isDate(f.endDate) ? "Nhập ngày dạng YYYY-MM-DD" : f.endDate < f.startDate ? "Ngày hết hạn phải sau ngày bắt đầu" : "",
    ms: f.milestones.some((m) => !m.label.trim() || !isDate(m.date)) ? "Mỗi mốc cần có tên và ngày dạng YYYY-MM-DD" : "",
  };
  const submit = () => {
    setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    const { text, ...rest } = f;
    const ms = rest.milestones.some((m) => m.kind === "expire") ? rest.milestones : [...rest.milestones, { id: uid("m"), label: "Ngày hết hạn", date: rest.endDate, kind: "expire" as const }];
    onSubmit({ ...rest, milestones: ms, id: initial.id, keyClauses: keys.split("\n").map((s) => s.trim()).filter(Boolean), clauses: textToClauses(text, initial.clauses), uncertain: [] });
  };
  return (
    <Card style={{ gap: space[3] }}>
      <Field label="Tên hợp đồng" value={f.name} onChangeText={(v) => set("name", v)} error={touched ? errs.name : undefined} />
      <View style={{ gap: 4 }}><Row>{flag("parties")}</Row><Field label="Bên liên quan" value={f.parties} onChangeText={(v) => set("parties", v)} /></View>
      <Field label="Loại hợp đồng" value={f.kind} onChangeText={(v) => set("kind", v)} />
      <View style={{ gap: 4 }}><Row>{flag("startDate")}</Row><Field label="Ngày bắt đầu (YYYY-MM-DD)" value={f.startDate} onChangeText={(v) => set("startDate", v)} error={touched ? errs.start : undefined} /></View>
      <View style={{ gap: 4 }}><Row>{flag("endDate")}</Row><Field label="Ngày hết hạn (YYYY-MM-DD)" value={f.endDate} onChangeText={(v) => set("endDate", v)} error={touched ? errs.end : undefined} /></View>
      <Field label="Thời gian và điều kiện gia hạn" value={f.renewNote} onChangeText={(v) => set("renewNote", v)} />
      <H2>Các mốc theo dõi và nhắc hạn</H2>
      <Muted>Hạn đóng tiền, ngày đáo hạn, hạn gia hạn, ngày hết hạn.</Muted>
      {f.milestones.map((m) => (
        <View key={m.id} style={{ gap: space[2], padding: space[3], borderWidth: 1, borderColor: color.line, borderRadius: 12 }}>
          <Field label="Tên mốc" value={m.label} onChangeText={(v) => setMs(m.id, { label: v })} />
          <Field label="Ngày (YYYY-MM-DD)" value={m.date} onChangeText={(v) => setMs(m.id, { date: v })} />
          <Row>{MILESTONE_KINDS.map((k) => <Chip key={k.value} label={k.label} active={m.kind === k.value} onPress={() => setMs(m.id, { kind: k.value })} />)}</Row>
          <Button title="Xoá mốc" icon="delete" variant="ghost" onPress={() => set("milestones", f.milestones.filter((x) => x.id !== m.id))} />
        </View>
      ))}
      {touched && !!errs.ms && <T style={{ color: color.danger }}>{errs.ms}</T>}
      <Button title="Thêm mốc" icon="add" variant="secondary" onPress={() => set("milestones", [...f.milestones, { id: uid("m"), label: "", date: "", kind: "payment" }])} />
      <Field label="Điều khoản quan trọng (mỗi dòng một điều)" value={keys} onChangeText={setKeys} multiline />
      <Field label="Nội dung hợp đồng (mỗi điều bắt đầu bằng “Điều 1.”)" value={f.text} onChangeText={(v) => set("text", v)} multiline />
      <Field label="Ghi chú của bạn" value={f.notes ?? ""} onChangeText={(v) => set("notes", v)} multiline />
      <Button title={submitLabel} icon="save" onPress={submit} />
      <Button title="Huỷ" variant="ghost" onPress={onCancel} />
    </Card>
  );
}
