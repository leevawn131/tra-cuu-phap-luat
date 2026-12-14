import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Card, H3, Muted, SampleTag } from "../../src/components/ui";
import Icon from "../../src/components/Icon";
import { color, radius, space } from "../../src/theme";

const items = [
  { to: "/utilities/plate", icon: "photo_camera", title: "Tra cứu phạt nguội", desc: "Nhập biển số để kiểm tra phương tiện." },
  { to: "/utilities/fine", icon: "traffic", title: "Tính mức phạt giao thông", desc: "Chọn loại phương tiện và hành vi." },
  { to: "/utilities/deadline", icon: "hourglass_top", title: "Tính thời hiệu", desc: "Tính ngày hết thời hiệu từ khoảng thời gian bạn nhập." },
  { to: "/utilities/dictionary", icon: "menu_book", title: "Từ điển pháp lý", desc: "Tra nghĩa thuật ngữ pháp lý thường gặp." },
];
export default function Utilities() {
  const router = useRouter();
  return (
    <Screen title="Tiện ích">
      <Muted>Các công cụ nhỏ giúp bạn xử lý nhanh việc pháp lý. Dữ liệu trong bản demo là dữ liệu minh hoạ.</Muted>
      <SampleTag />
      <View style={{ gap: space[3] }}>{items.map((u) => (
        <Card key={u.to} onPress={() => router.push(u.to as never)} style={{ flexDirection: "row", gap: space[3], alignItems: "center" }}>
          <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: color.emerald50, alignItems: "center", justifyContent: "center" }}><Icon name={u.icon} size={26} tint={color.emerald700} /></View>
          <View style={{ flex: 1 }}><H3>{u.title}</H3><Muted style={{ fontSize: 14 }}>{u.desc}</Muted></View>
        </Card>
      ))}</View>
    </Screen>
  );
}
