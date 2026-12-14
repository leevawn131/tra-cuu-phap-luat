import { Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Quota from "../../src/components/ai/Quota";
import { Badge, Button, Card, Empty, H2, Muted, Row, Small } from "../../src/components/ui";
import { PLANS } from "../../src/shared/config/plans";
import { daysUntil, fmtDate } from "../../src/shared/lib/format";
import { useApp } from "../../src/shared/state/context";
import { color, font, space, TAP } from "../../src/theme";

export default function Account() {
  const app = useApp();
  const router = useRouter();
  if (!app.user) {
    return <Screen back={false} title="Tài khoản"><Empty icon="account_circle" title="Bạn chưa đăng nhập" desc="Đăng nhập để xem tài khoản, gói và lượt hỏi còn lại." action={<View style={{ gap: space[2], alignSelf: "stretch" }}><Button title="Đăng nhập" onPress={() => router.push("/login")} /><Button title="Đăng ký" variant="secondary" onPress={() => router.push("/register")} /></View>} /></Screen>;
  }
  const left = app.planExpires ? daysUntil(app.planExpires) : null;
  const r = app.reminders;
  const toggle = (k: keyof typeof r, label: string) => (
    <View key={k} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
      <Text style={{ fontFamily: font.medium, color: color.ink, flex: 1 }}>{label}</Text>
      <Switch accessibilityLabel={label} value={r[k]} onValueChange={(v) => app.setReminders({ ...r, [k]: v })} trackColor={{ true: color.emerald }} />
    </View>
  );
  return (
    <Screen back={false} title="Tài khoản">
      <Card style={{ gap: space[1] }}><H2>Thông tin cá nhân</H2><Text style={{ fontFamily: font.semibold, color: color.ink }}>{app.user.name}</Text><Muted>{app.user.email}</Muted><Small>Vai trò: {app.user.role === "lawyer" ? "Luật sư" : "Người dùng"}</Small></Card>
      <Card style={{ gap: space[2] }}>
        <H2>Gói hiện tại</H2>
        <Row><Badge tone={app.plan === "free" ? "neutral" : "brand"}>{PLANS[app.plan].name}</Badge>{app.plan !== "free" && app.planExpires && <Muted>Đến {fmtDate(app.planExpires)} (còn {Math.max(0, left ?? 0)} ngày)</Muted>}</Row>
        <Quota />
        <Button title={app.plan === "free" ? "Nâng cấp gói" : "Xem các gói"} onPress={() => router.push("/pricing")} />
        {app.user.role === "lawyer" && <Button title="Hồ sơ luật sư" variant="secondary" onPress={() => router.push("/lawyers/portal")} />}
      </Card>
      <Card style={{ gap: space[1] }}><H2>Cài đặt nhắc hạn</H2>{toggle("d7", "Nhắc trước 7 ngày")}{toggle("d1", "Nhắc trước 1 ngày")}{toggle("email", "Gửi thêm qua email (minh hoạ)")}</Card>
      <Card style={{ gap: space[2] }}><H2>Quyền riêng tư</H2><Muted>Nội dung hợp đồng của bạn chỉ dùng để cung cấp các tính năng bạn yêu cầu. Xem đầy đủ ở mục Giới thiệu.</Muted><Button title="Chính sách bảo mật" variant="ghost" icon="lock" onPress={() => router.push("/about")} /></Card>
      <Button title="Đăng xuất" variant="secondary" icon="logout" onPress={() => app.logout()} />
      <Button title="Đặt lại dữ liệu demo" variant="ghost" icon="restart_alt" onPress={() => app.resetDemo()} />
    </Screen>
  );
}
