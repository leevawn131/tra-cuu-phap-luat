import { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Disclaimer, Empty, H2, Loading, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { fmtDate } from "../../src/shared/lib/format";
import { color, font, space } from "../../src/theme";

export default function NewsDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: n, loading, error, retry } = useAsync(() => api.getNews(Number(id)), id);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  if (loading) return <Screen title="Tin tức"><Loading rows={2} /></Screen>;
  if (error) return <Screen title="Tin tức"><Empty icon="wifi_off" title="Không tải được bài viết" action={<Button title="Thử lại" onPress={retry} />} /></Screen>;
  if (!n) return <Screen title="Tin tức"><Empty icon="search_off" title="Không tìm thấy bài viết" /></Screen>;
  return (
    <Screen title={n.title}>
      <Row><Badge tone="brand">{n.category}</Badge><Small>{fmtDate(n.date)}</Small><SampleTag /></Row>
      <Card style={{ gap: space[3] }}>{n.body.map((p) => <Text key={p} style={{ fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: color.ink }}>{p}</Text>)}<Disclaimer /></Card>
      {done && <Card style={{ gap: space[1] }}><H2>Tóm tắt (mẫu)</H2><Muted>{n.summary}</Muted></Card>}
      <View style={{ gap: space[2] }}>
        <Button title="Tóm tắt bằng AI" icon="auto_awesome" loading={busy} onPress={() => { setBusy(true); setTimeout(() => { setBusy(false); setDone(true); }, 800); }} />
        <Button title="Hỏi AI về tin này" icon="smart_toy" variant="secondary" onPress={() => router.push(`/ai?q=${encodeURIComponent(`Giải thích bài: ${n.title}`)}` as never)} />
      </View>
    </Screen>
  );
}
