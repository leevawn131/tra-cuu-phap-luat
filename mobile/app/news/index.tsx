import { useState } from "react";
import { View } from "react-native";
import Screen from "../../src/components/Screen";
import Async from "../../src/components/Async";
import { NewsItemCard } from "../../src/components/Lists";
import { Chip, Row, SampleTag } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { newsCategories } from "../../src/shared/data/news";
import { space } from "../../src/theme";

export default function News() {
  const [cat, setCat] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.listNews(cat), cat);
  return (
    <Screen title="Tin tức pháp luật" onRefresh={retry}>
      <SampleTag />
      <Row><Chip label="Tất cả" active={cat === ""} onPress={() => setCat("")} />{newsCategories.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}</Row>
      <Async loading={loading} error={error} data={data} retry={retry} empty={{ title: "Chưa có bài phù hợp", desc: "Thử chọn chuyên mục khác." }}>
        {(items) => <View style={{ gap: space[3] }}>{items.map((n) => <NewsItemCard key={n.id} n={n} />)}</View>}
      </Async>
    </Screen>
  );
}
