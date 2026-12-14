import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Badge, Button, Card, H2, Muted } from "./ui";
import Icon from "./Icon";
import { color, font, space } from "../theme";
import { PLANS, formatVnd } from "../shared/config/plans";
import type { PlanId } from "../shared/config/plans";
import type { Term } from "../shared/state/context";

const perks: Record<PlanId, string[]> = {
  free: ["Tra cứu văn bản, tin tức, hợp đồng mẫu", "Chatbot AI tối đa {n} câu mỗi ngày", "Tóm tắt văn bản bằng cách dán nội dung", "Không giới hạn thời gian, không cần thẻ"],
  premium: ["Mọi thứ của Free", "Quản lý hợp đồng và nhắc hạn", "Cảnh báo luật mới theo hợp đồng", "Tải tệp để tóm tắt, bôi đen để hỏi", "Chatbot AI {n} câu mỗi ngày"],
  business: ["Mọi thứ của Premium", "Nhiều tài khoản trong một đơn vị", "Ưu tiên kết nối luật sư", "Ưu đãi theo số lượng tài khoản (dự kiến)"],
};

export default function PlanCard({ id, term, current, highlight }: { id: PlanId; term: Term; current: boolean; highlight?: boolean }) {
  const router = useRouter();
  const p = PLANS[id];
  const price = term === "year" ? p.priceYear : p.priceMonth;
  const saving = p.priceMonth > 0 && term === "year" ? Math.round((1 - p.priceYear / 12 / p.priceMonth) * 100) : 0;
  return (
    <Card style={[{ gap: space[2] }, highlight && { borderColor: color.emerald, borderWidth: 2 }]}>
      {highlight && <Badge tone="brand">Phổ biến</Badge>}
      <H2>{p.name}</H2>
      <Muted>{p.audience}</Muted>
      <Text style={{ fontFamily: font.bold, fontSize: 28, color: color.navy }}>{formatVnd(price)}{price > 0 && <Text style={{ fontFamily: font.regular, fontSize: 14, color: color.muted }}> / {term === "year" ? "12 tháng" : "tháng"}</Text>}</Text>
      {saving > 0 && <Text style={{ fontFamily: font.semibold, color: color.ok, fontSize: 14 }}>Trả 10 tháng, dùng 12 tháng (khoảng {formatVnd(Math.round(p.priceYear / 12))} mỗi tháng, rẻ hơn khoảng {saving}%)</Text>}
      <View style={{ gap: space[2], marginVertical: space[2] }}>
        {perks[id].map((t) => (
          <View key={t} style={{ flexDirection: "row", gap: space[2] }}><Icon name="check_circle" size={20} tint={color.emerald} /><Text style={{ flex: 1, fontFamily: font.regular, fontSize: 14, color: color.ink }}>{t.replace("{n}", String(p.dailyQuestions))}</Text></View>
        ))}
      </View>
      {current ? <Button title="Gói hiện tại" variant="secondary" disabled />
        : id === "free" ? <Button title="Bắt đầu miễn phí" variant="secondary" onPress={() => router.push("/register")} />
        : <Button title={`Chọn gói ${p.name}`} onPress={() => router.push(`/payment?plan=${id}&term=${term}` as never)} />}
    </Card>
  );
}
