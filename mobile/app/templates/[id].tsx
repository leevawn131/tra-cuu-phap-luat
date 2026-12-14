import { useState } from "react";
import { Share, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { Button, Card, Disclaimer, Empty, Field, H2, Loading, Muted, Row, Small } from "../../src/components/ui";
import Icon from "../../src/components/Icon";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { fillClause } from "../../src/shared/data/templates";
import { canUse } from "../../src/shared/config/plans";
import { addDays, todayISO, uid } from "../../src/shared/lib/format";
import { useApp } from "../../src/shared/state/context";
import type { UserContract } from "../../src/shared/types";
import { color, font, radius, space } from "../../src/theme";

const steps = ["Điền thông tin", "Điều khoản", "Xem trước"];

export default function TemplateEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const { data: t, loading, error, retry } = useAsync(() => api.getTemplate(id), id);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({ signDate: todayISO() });
  if (loading) return <Screen title="Hợp đồng mẫu"><Loading /></Screen>;
  if (error) return <Screen title="Hợp đồng mẫu"><Empty icon="wifi_off" title="Không tải được mẫu" action={<Button title="Thử lại" onPress={retry} />} /></Screen>;
  if (!t) return <Screen title="Hợp đồng mẫu"><Empty icon="search_off" title="Không tìm thấy mẫu hợp đồng" /></Screen>;
  const canSave = canUse(app.plan, "templateSave");
  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const text = () => [t.name.toUpperCase(), ...t.clauses.map((c) => `${c.title}\n${fillClause(c.text, values)}`), "Dữ liệu minh hoạ. Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư."].join("\n\n");
  const save = () => {
    const sign = values.signDate || todayISO();
    const months = Number(values.term) || 12;
    const c: UserContract = {
      id: uid("hd"), name: `${t.name} (soạn từ mẫu)`, kind: t.name.replace("Hợp đồng ", ""), parties: `Bên A: ${values.partyA || "chưa điền"} | Bên B: ${values.partyB || "chưa điền"}`,
      startDate: sign, endDate: addDays(sign, months * 30), renewNote: "Chưa thiết lập",
      milestones: [{ id: "m1", label: "Ngày ký", date: sign, kind: "start" }, { id: "m2", label: "Ngày hết hạn dự kiến", date: addDays(sign, months * 30), kind: "expire" }],
      keyClauses: t.clauses.slice(0, 3).map((c) => c.title), clauses: t.clauses.map((c) => ({ id: c.id, title: c.title, text: fillClause(c.text, values), tags: [] })),
    };
    app.addContract(c);
    router.replace(`/contract/${c.id}` as never);
  };
  return (
    <Screen title={t.name}>
      <Row>{steps.map((s, i) => (
        <View key={s} accessibilityState={{ selected: i === step }} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.pill, backgroundColor: i === step ? color.navy : i < step ? color.emerald100 : color.surface2 }}>
          <Icon name={i < step ? "check_circle" : "radio_button_unchecked"} size={16} tint={i === step ? color.white : i < step ? color.emerald700 : color.muted} />
          <Text style={{ fontFamily: font.semibold, fontSize: 12, color: i === step ? color.white : i < step ? color.emerald700 : color.muted }}>{s}</Text>
        </View>
      ))}</Row>
      {step === 0 && (
        <Card style={{ gap: space[3] }}>
          {t.fields.map((f) => <Field key={f.key} label={f.label} placeholder={f.placeholder} keyboardType={f.type === "number" ? "numeric" : "default"} value={values[f.key] ?? ""} onChangeText={(v) => set(f.key, v)} />)}
          <Small>Chỗ để trống sẽ hiện trong ngoặc vuông ở bản xem trước.</Small>
          <Button title="Tiếp tục" onPress={() => setStep(1)} />
        </Card>
      )}
      {step === 1 && (
        <Card style={{ gap: space[3] }}>
          <H2>Điều khoản gợi ý và giải thích</H2>
          {t.clauses.map((c) => (
            <View key={c.id} style={{ gap: 4 }}>
              <Text style={{ fontFamily: font.semibold, color: color.ink }}>{c.title}</Text>
              <Text style={{ fontFamily: font.regular, color: color.ink }}>{fillClause(c.text, values)}</Text>
              <View style={{ backgroundColor: color.emerald50, padding: space[2], borderRadius: radius.sm, flexDirection: "row", gap: 6 }}><Icon name="lightbulb" size={16} tint={color.emerald700} /><Text style={{ flex: 1, fontFamily: font.regular, fontSize: 13, color: color.emerald700 }}>{c.explain}</Text></View>
            </View>
          ))}
          <Disclaimer />
          <Row><Button title="Quay lại" variant="ghost" onPress={() => setStep(0)} /><Button title="Xem trước" onPress={() => setStep(2)} /></Row>
        </Card>
      )}
      {step === 2 && (
        <View style={{ gap: space[3] }}>
          <Card style={{ gap: space[2] }}>
            <Text style={{ fontFamily: font.bold, textAlign: "center", color: color.navy, fontSize: 17 }}>{t.name.toUpperCase()}</Text>
            <Muted style={{ textAlign: "center" }}>Ngày ký: {values.signDate || "[chưa điền]"}</Muted>
            {t.clauses.map((c) => <View key={c.id}><Text style={{ fontFamily: font.semibold, color: color.ink }}>{c.title}</Text><Text style={{ fontFamily: font.regular, color: color.ink, lineHeight: 22 }}>{fillClause(c.text, values)}</Text></View>)}
            <Small>Dữ liệu minh hoạ. Mẫu cần được luật sư rà soát trước khi dùng thật.</Small>
          </Card>
          <Disclaimer />
          {!canSave && <Upgrade title="Lưu vào Hợp đồng của tôi là tính năng Premium" desc="Bạn vẫn có thể chia sẻ bản nháp. Nâng cấp để lưu hợp đồng và nhận nhắc hạn." />}
          <Button title="Chia sẻ bản nháp" icon="share" variant="secondary" onPress={() => void Share.share({ message: text() })} />
          <Button title="Lưu vào Hợp đồng của tôi" icon={canSave ? "save" : "lock"} disabled={!canSave} onPress={save} />
          <Button title="Quay lại" variant="ghost" onPress={() => setStep(1)} />
        </View>
      )}
    </Screen>
  );
}
