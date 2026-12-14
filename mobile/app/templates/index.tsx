import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Async from "../../src/components/Async";
import { Badge, Button, Card, Chip, Field, H3, Muted, Row, SampleTag } from "../../src/components/ui";
import Icon from "../../src/components/Icon";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { templateKinds } from "../../src/shared/data/templates";
import { color, space } from "../../src/theme";

export default function Templates() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchTemplates(q, kind), `${q}|${kind}`);
  return (
    <Screen title="Hợp đồng mẫu">
      <Muted>Chọn mẫu, điền thông tin theo từng bước và xem trước. Xem và điền thử miễn phí, lưu vào Hợp đồng của tôi là gói Premium.</Muted>
      <Field label="Tìm mẫu hợp đồng" value={q} onChangeText={setQ} placeholder="Ví dụ: thuê nhà, lao động" />
      <Row><Chip label="Tất cả" active={kind === ""} onPress={() => setKind("")} />{templateKinds.map((k) => <Chip key={k} label={k} active={kind === k} onPress={() => setKind(k)} />)}</Row>
      <Async loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có mẫu phù hợp", desc: "Thử từ khoá khác." }}>
        {(items) => <View style={{ gap: space[3] }}>{items.map((t) => (
          <Card key={t.id} style={{ gap: space[2] }}>
            <Row><Icon name={t.icon} size={26} tint={color.emerald700} /><Badge tone="brand">{t.kind}</Badge>{t.popular && <Badge tone="warn">Dùng nhiều</Badge>}<SampleTag /></Row>
            <H3>{t.name}</H3><Muted>{t.desc}</Muted>
            <Button title="Soạn hợp đồng" onPress={() => router.push(`/templates/${t.id}` as never)} />
          </Card>
        ))}</View>}
      </Async>
    </Screen>
  );
}
