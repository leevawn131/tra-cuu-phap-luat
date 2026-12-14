import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Button, Card, Disclaimer, Empty, Field, H3, Muted, SampleTag, Small } from "../../src/components/ui";
import { dictionary } from "../../src/shared/data/utilities";
import { matches } from "../../src/shared/lib/format";
import { space } from "../../src/theme";

export default function Dictionary() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const list = dictionary.filter((d) => !q || matches(`${d.term} ${d.meaning}`, q));
  return (
    <Screen title="Từ điển pháp lý">
      <SampleTag />
      <Field label="Tìm thuật ngữ" value={q} onChangeText={setQ} placeholder="Ví dụ: đặt cọc" />
      {list.length === 0 ? <Empty icon="search_off" title="Không có thuật ngữ phù hợp" desc="Thử từ khoá khác hoặc hỏi AI." action={<Button title="Hỏi AI" onPress={() => router.push(`/ai?q=${encodeURIComponent(q)}` as never)} />} /> : (
        <View style={{ gap: space[3] }}>{list.map((d) => (
          <Card key={d.term} style={{ gap: space[1] }}><H3>{d.term}</H3><Muted>{d.meaning}</Muted>{d.related && <Small>Tham khảo: {d.related}</Small>}
            <Button title="Hỏi AI về thuật ngữ này" variant="ghost" onPress={() => router.push(`/ai?q=${encodeURIComponent(`Giải thích ${d.term}`)}` as never)} /></Card>
        ))}</View>
      )}
      <Disclaimer />
    </Screen>
  );
}
