import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import Async from "../src/components/Async";
import { Badge, Button, Card, Chip, Field, H3, Muted, Row, SampleTag } from "../src/components/ui";
import Icon from "../src/components/Icon";
import { api } from "../src/api";
import { useAsync } from "../src/hooks/useAsync";
import { templateKinds } from "../src/shared/data/templates";
import { color, space } from "../src/theme";

export default function Lookup() {
  const router = useRouter();
  const p = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(p.q ?? "");
  const [kind, setKind] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchTemplates(q, kind), `${q}|${kind}`);
  return (
    <Screen title="Tra cứu hợp đồng">
      <Card style={{ gap: space[2] }}>
        <H3>Bạn đã có hợp đồng cần đọc?</H3>
        <Muted>Dán nội dung để được tóm tắt, hoặc chọn đoạn để hỏi ngay trên hợp đồng.</Muted>
        <Button title="Tóm tắt hợp đồng" icon="summarize" onPress={() => router.push("/ai?tab=summary" as never)} />
        <Button title="Chọn đoạn để hỏi" icon="text_select_start" variant="secondary" onPress={() => router.push("/ai?tab=reader" as never)} />
      </Card>
      <Field label="Tìm loại hợp đồng hoặc điều khoản" value={q} onChangeText={setQ} placeholder="Ví dụ: thuê nhà, đặt cọc" />
      <Row><Chip label="Tất cả" active={kind === ""} onPress={() => setKind("")} />{templateKinds.map((k) => <Chip key={k} label={k} active={kind === k} onPress={() => setKind(k)} />)}</Row>
      <Async loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có loại hợp đồng phù hợp", desc: "Thử từ khoá khác hoặc bỏ bộ lọc." }}>
        {(items) => <View style={{ gap: space[3] }}>{items.map((t) => (
          <Card key={t.id} onPress={() => router.push(`/templates/${t.id}` as never)} style={{ gap: space[2] }}>
            <Row><Icon name={t.icon} size={26} tint={color.emerald700} /><Badge tone="brand">{t.kind}</Badge><SampleTag /></Row>
            <H3>{t.name}</H3><Muted>{t.desc}</Muted><Muted style={{ fontSize: 13 }}>{t.clauses.length} điều khoản thường gặp</Muted>
          </Card>
        ))}</View>}
      </Async>
    </Screen>
  );
}
