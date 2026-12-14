import { useState } from "react";
import { View } from "react-native";
import Screen from "../../src/components/Screen";
import Async from "../../src/components/Async";
import { LawyerItem } from "../../src/components/Lists";
import { Chip, Muted, Row, T } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { lawyerAreas, lawyerFields } from "../../src/shared/data/lawyers";
import { withMine } from "../../src/shared/lib/lawyers";
import { useApp } from "../../src/shared/state/context";
import { space } from "../../src/theme";

export default function Lawyers() {
  const app = useApp();
  const [field, setField] = useState("");
  const [area, setArea] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.listLawyers(field, area), `${field}|${area}`);
  const list = data ? withMine(data, app.lawyerProfile, { field, area }) : undefined;
  return (
    <Screen title="Tìm luật sư" onRefresh={retry}>
      <Muted>Phí tư vấn tính riêng theo từng vụ việc. Hồ sơ là dữ liệu minh hoạ; thẻ “Quảng cáo” không ảnh hưởng nội dung trả lời của chatbot.</Muted>
      <T style={{ fontWeight: "600" }}>Lĩnh vực</T>
      <Row><Chip label="Tất cả" active={field === ""} onPress={() => setField("")} />{lawyerFields.map((f) => <Chip key={f} label={f} active={field === f} onPress={() => setField(f)} />)}</Row>
      <T style={{ fontWeight: "600" }}>Khu vực</T>
      <Row><Chip label="Tất cả" active={area === ""} onPress={() => setArea("")} />{lawyerAreas.map((f) => <Chip key={f} label={f} active={area === f} onPress={() => setArea(f)} />)}</Row>
      <Async loading={loading} error={error} data={list} retry={retry} empty={{ title: "Chưa có luật sư phù hợp", desc: "Thử chọn lĩnh vực hoặc khu vực khác." }}>
        {(items) => <View style={{ gap: space[3] }}>{items.map((l) => <LawyerItem key={l.id} l={l} />)}</View>}
      </Async>
    </Screen>
  );
}
