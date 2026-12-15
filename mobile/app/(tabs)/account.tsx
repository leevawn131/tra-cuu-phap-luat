import { Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Quota from "../../src/components/ai/Quota";
import Team from "../../src/components/Team";
import Icon from "../../src/components/Icon";
import { Badge, Button, Card, Chip, Empty, H2, Muted, Row, Small } from "../../src/components/ui";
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
  const { days, email } = app.reminders;
  const toggleDay = (d: number) => app.setReminders({ days: days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort((x, y) => y - x), email });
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
      {app.plan === "business" && <Team />}
      <Card style={{ gap: space[2] }}>
        <H2>Cài đặt nhắc hạn</H2>
        <Muted>Nhắc khi mốc thời gian còn bao nhiêu ngày. Mặc định trước 7 ngày và 1 ngày.</Muted>
        <Row>{[30, 14, 7, 3, 1].map((d) => <Chip key={d} label={`Trước ${d} ngày`} active={days.includes(d)} onPress={() => toggleDay(d)} />)}</Row>
        {days.length === 0 && <Text style={{ color: color.danger, fontFamily: font.regular }}>Bạn chưa chọn mốc nhắc nào.</Text>}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
          <Text style={{ fontFamily: font.medium, color: color.ink, flex: 1 }}>Gửi thêm qua email (minh hoạ)</Text>
          <Switch accessibilityLabel="Gửi qua email" value={email} onValueChange={(v) => app.setReminders({ days, email: v })} trackColor={{ true: color.emerald }} />
        </View>
      </Card>
      <Card onPress={() => router.push("/settings")} style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <Icon name="manage_accounts" size={28} tint={color.emerald700} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.navy }}>Cài đặt và quyền riêng tư</Text>
          <Muted>Đổi tên đăng nhập, họ và tên, ngày sinh, số điện thoại, mật khẩu.</Muted>
        </View>
        <Icon name="chevron_right" tint={color.muted} />
      </Card>
      <Button title="Đăng xuất" variant="secondary" icon="logout" onPress={() => app.logout()} />
      <Button title="Đặt lại dữ liệu demo" variant="ghost" icon="restart_alt" onPress={() => app.resetDemo()} />
    </Screen>
  );
}
