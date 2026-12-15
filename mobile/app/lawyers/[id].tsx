import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Disclaimer, Empty, Loading, Muted, Row, SampleTag, Small } from "../../src/components/ui";
import { api } from "../../src/api";
import { useAsync } from "../../src/hooks/useAsync";
import { ME_ID, profileToLawyer } from "../../src/shared/lib/lawyers";
import { useApp } from "../../src/shared/state/context";
import { space } from "../../src/theme";

export default function LawyerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const { data, loading, error, retry } = useAsync(() => api.getLawyer(id), id);
  const l = id === ME_ID ? profileToLawyer(app.lawyerProfile) ?? undefined : data;
  if (loading && id !== ME_ID) return <Screen title="Hồ sơ luật sư"><Loading rows={2} /></Screen>;
  if (error) return <Screen title="Hồ sơ luật sư"><Empty icon="wifi_off" title="Không tải được hồ sơ" action={<Button title="Thử lại" onPress={retry} />} /></Screen>;
  if (!l) return <Screen title="Hồ sơ luật sư"><Empty icon="search_off" title="Không tìm thấy hồ sơ luật sư" /></Screen>;
  return (
    <Screen title={l.name}>
      <Row>{l.ad && <Badge tone="warn">Quảng cáo</Badge>}{l.sample && <SampleTag />}{l.fields.map((f) => <Badge key={f} tone="brand">{f}</Badge>)}</Row>
      <Card style={{ gap: space[2] }}>
        <Muted>{l.bio}</Muted>
        <Small>Khu vực: {l.area}</Small><Small>Kinh nghiệm: {l.years} năm</Small><Small>{l.reviews ? `Đánh giá: ${l.rating} (${l.reviews} lượt)` : "Chưa có đánh giá"}</Small>
        <Small>Phí tư vấn tính riêng theo từng vụ việc, luật sư sẽ báo trước khi bắt đầu.</Small>
        <Disclaimer />
      </Card>
      <View style={{ gap: space[2] }}>
        <Button title="Gửi câu hỏi" icon="edit_note" onPress={() => router.push(`/lawyers/ask?lawyer=${l.id}&mode=question` as never)} />
        <Button title="Đặt lịch tư vấn" icon="event" variant="secondary" onPress={() => router.push(`/lawyers/ask?lawyer=${l.id}&mode=booking` as never)} />
      </View>
    </Screen>
  );
}
