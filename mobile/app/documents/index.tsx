import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Screen from "../../src/components/Screen";
import Async from "../../src/components/Async";
import { DocItem } from "../../src/components/Lists";
import { Button, Chip, Field, Muted, Row } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { docFields } from "../../src/shared/data/documents";
import type { DocKind } from "../../src/shared/types";
import { space } from "../../src/theme";

const modes: Record<string, { title: string; kinds?: DocKind[]; onlyNew?: boolean }> = {
  luat: { title: "Luật và Bộ luật", kinds: ["Luật", "Bộ luật"] },
  "nghi-dinh": { title: "Nghị định", kinds: ["Nghị định"] },
  "thong-tu": { title: "Thông tư", kinds: ["Thông tư"] },
  moi: { title: "Văn bản mới ban hành", onlyNew: true },
};

export default function Documents() {
  const p = useLocalSearchParams<{ q?: string; mode?: string }>();
  const m = modes[p.mode ?? ""];
  const [q, setQ] = useState(p.q ?? "");
  const [field, setField] = useState("");
  const [status, setStatus] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchDocuments({ q, kinds: m?.kinds, onlyNew: m?.onlyNew, field, status }), `${q}|${field}|${status}|${p.mode}`);
  return (
    <Screen title={m?.title ?? "Văn bản pháp luật"}>
      <Field label="Từ khoá hoặc số hiệu" value={q} onChangeText={setQ} placeholder="Ví dụ: đất đai, 45/2019" />
      <Row>{docFields.map((f) => <Chip key={f} label={f} active={field === f} onPress={() => setField(field === f ? "" : f)} />)}</Row>
      <Row>{["Còn hiệu lực", "Hết hiệu lực"].map((s) => <Chip key={s} label={s} active={status === s} onPress={() => setStatus(status === s ? "" : s)} />)}{!!(q || field || status) && <Button title="Xoá lọc" variant="ghost" onPress={() => { setQ(""); setField(""); setStatus(""); }} />}</Row>
      <Muted style={{ fontSize: 13 }}>Một số văn bản là dữ liệu minh hoạ, đã có nhãn. Hãy đối chiếu nguồn chính thức.</Muted>
      <Async loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không tìm thấy văn bản phù hợp", desc: "Thử bỏ bớt bộ lọc hoặc dùng từ khoá khác." }}>
        {(items) => <View style={{ gap: space[3] }}>{items.map((d) => <DocItem key={d.id} d={d} />)}</View>}
      </Async>
    </Screen>
  );
}
