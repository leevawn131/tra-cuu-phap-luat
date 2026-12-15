import { useState } from "react";
import { Linking, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Disclaimer, Empty, H2, Loading, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { fmtDate } from "../../src/shared/lib/format";
import { space } from "../../src/theme";

export default function DocumentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: d, loading, error, retry } = useAsync(() => api.getDocument(id), id);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (loading) return <Screen title="Văn bản"><Loading rows={2} /></Screen>;
  if (error) return <Screen title="Văn bản"><Empty icon="wifi_off" title="Không tải được văn bản" action={<Button title="Thử lại" onPress={retry} />} /></Screen>;
  if (!d) return <Screen title="Văn bản"><Empty icon="search_off" title="Không tìm thấy văn bản" /></Screen>;
  const tone = d.status === "Còn hiệu lực" ? "ok" : d.status === "Hết hiệu lực" ? "danger" : "warn";
  return (
    <Screen title={d.title}>
      <Row><Badge tone={tone}>{d.status}</Badge><Badge tone="brand">{d.kind}</Badge>{d.sample && <SampleTag />}</Row>
      <Card style={{ gap: space[1] }}>
        <H2>Thông tin chung</H2>
        <Small>Số hiệu: {d.number}</Small><Small>Cơ quan: {d.issuer}</Small><Small>Năm: {d.year}</Small><Small>Hiệu lực từ: {fmtDate(d.effectiveDate)}</Small><Small>Lĩnh vực: {d.field}</Small>
        <Muted>{d.summary}</Muted>
        {!d.sample && <Small>Chỉ nêu thông tin tham khảo. Toàn văn và các sửa đổi mới nhất xem tại nguồn chính thức.</Small>}
      </Card>
      <Card style={{ gap: space[1] }}><H2>Mục lục (minh hoạ)</H2>{d.outline.map((o, i) => <Muted key={o}>{i + 1}. {o}</Muted>)}</Card>
      {(busy || done) && <Card style={{ gap: space[1] }}><H2>Tóm tắt bằng AI (mẫu)</H2>{busy ? <Muted>Đang tóm tắt...</Muted> : <><Muted>{d.summary}</Muted><Disclaimer /></>}</Card>}
      <View style={{ gap: space[2] }}>
        <Button title="Tóm tắt" icon="summarize" loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); setDone(true); }, 900); }} />
        <Button title="Hỏi AI" icon="smart_toy" variant="secondary" onPress={() => router.push(`/ai?q=${encodeURIComponent(`Giải thích ${d.title}`)}` as never)} />
        <Button title="Nguồn chính thức" icon="open_in_new" variant="ghost" onPress={() => void Linking.openURL("https://vbpl.vn")} />
      </View>
    </Screen>
  );
}
