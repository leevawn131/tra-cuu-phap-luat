import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Chip, Field, H2, H3, Muted, Row, Small, T } from "../../src/components/ui";
import { LAWYER_FEES, formatVnd } from "../../src/shared/config/plans";
import { lawyerAreas, lawyerFields } from "../../src/shared/data/lawyers";
import { useApp } from "../../src/shared/state/context";
import { color, radius, space } from "../../src/theme";

export default function Portal() {
  const app = useApp();
  const router = useRouter();
  const p = app.lawyerProfile;
  const [form, setForm] = useState({ name: app.user?.name ?? "", field: "", area: "", years: "", bio: "" });
  const [touched, setTouched] = useState(false);
  const [paying, setPaying] = useState(false);
  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));
  const errs = { name: !form.name.trim() ? "Hãy nhập họ tên" : "", field: !form.field ? "Hãy chọn lĩnh vực" : "", area: !form.area ? "Hãy chọn khu vực" : "", years: form.years === "" || !(Number(form.years) >= 0) ? "Hãy nhập số năm kinh nghiệm" : "" };

  const info = (
    <Card style={{ gap: space[1] }}>
      <H3>Phí và gói quảng bá</H3>
      <Muted>• Đăng ký hồ sơ lần đầu: {formatVnd(LAWYER_FEES.registration)}, một lần, hồ sơ lưu mãi mãi.</Muted>
      {LAWYER_FEES.promotions.map((g) => <Muted key={g.id}>• {g.name}: {formatVnd(g.price)}, tiếp cận khoảng {g.reach.toLocaleString("vi-VN")} người.</Muted>)}
      <Small>Vị trí quảng cáo luôn gắn nhãn “Quảng cáo” và không làm thay đổi nội dung trả lời của chatbot.</Small>
    </Card>
  );

  if (app.user?.role !== "lawyer") {
    return (
      <Screen title="Dành cho luật sư">
        <Card style={{ gap: space[3] }}><H2>Cần tài khoản Luật sư</H2><Muted>Trang này dành cho tài khoản có vai trò “Luật sư”. Khi đăng ký, hãy chọn vai trò Luật sư.</Muted>
          <Button title="Đăng ký tài khoản Luật sư" onPress={() => router.push("/register?role=lawyer" as never)} /><Button title="Đăng nhập" variant="secondary" onPress={() => router.push("/login")} /></Card>
        {info}
      </Screen>
    );
  }
  const register = () => {
    setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    setPaying(true);
    setTimeout(() => {
      app.saveLawyerProfile({ ...form, status: "Chờ duyệt" });
      setPaying(false);
      setTimeout(() => app.patchLawyerProfile({ status: "Đã duyệt" }), 3000);
    }, 900);
  };
  const buy = (id: string, reach: number) => app.patchLawyerProfile({ promo: { id, reach, reached: Math.round(reach * 0.1) } });
  return (
    <Screen title="Dành cho luật sư">
      {!p ? (
        <Card style={{ gap: space[3] }}>
          <H2>Đăng ký hồ sơ luật sư</H2>
          <Muted>Phí đăng ký {formatVnd(LAWYER_FEES.registration)}, một lần. Thanh toán trong demo là mô phỏng, không thu tiền thật.</Muted>
          <Field label="Họ tên" value={form.name} onChangeText={(v) => set("name", v)} error={touched ? errs.name : undefined} />
          <Field label="Số năm kinh nghiệm" keyboardType="numeric" value={form.years} onChangeText={(v) => set("years", v)} error={touched ? errs.years : undefined} />
          <T style={{ fontWeight: "600" }}>Lĩnh vực</T><Row>{lawyerFields.map((f) => <Chip key={f} label={f} active={form.field === f} onPress={() => set("field", f)} />)}</Row>
          {touched && !!errs.field && <T style={{ color: color.danger }}>{errs.field}</T>}
          <T style={{ fontWeight: "600" }}>Khu vực</T><Row>{lawyerAreas.map((f) => <Chip key={f} label={f} active={form.area === f} onPress={() => set("area", f)} />)}</Row>
          {touched && !!errs.area && <T style={{ color: color.danger }}>{errs.area}</T>}
          <Field label="Giới thiệu ngắn" value={form.bio} onChangeText={(v) => set("bio", v)} multiline />
          <Button title={`Thanh toán ${formatVnd(LAWYER_FEES.registration)} (mô phỏng) và gửi hồ sơ`} icon="payments" size="lg" loading={paying} onPress={register} />
        </Card>
      ) : (
        <Card style={{ gap: space[2] }}>
          <Row><H2>Hồ sơ của bạn</H2><Badge tone={p.status === "Đã duyệt" ? "ok" : "warn"}>{p.status}</Badge><Badge>Duyệt tự động (mô phỏng)</Badge></Row>
          <Muted>{p.name} | {p.field} | {p.area} | {p.years} năm</Muted>
          {p.status === "Chờ duyệt" ? <><Muted>Hồ sơ đang chờ duyệt, thường mất vài giây trong demo.</Muted><Button title="Làm mới trạng thái" variant="secondary" onPress={() => app.patchLawyerProfile({ status: "Đã duyệt" })} /></> : <Muted>Hồ sơ đã xuất hiện trong danh sách luật sư.</Muted>}
        </Card>
      )}
      {info}
      {p?.status === "Đã duyệt" && (
        <Card style={{ gap: space[3] }}>
          <H2>Mua gói quảng bá</H2>
          {LAWYER_FEES.promotions.map((g) => (
            <View key={g.id} style={{ backgroundColor: color.surface2, borderRadius: radius.md, padding: space[3], gap: space[1] }}>
              <H3>{g.name}</H3><T style={{ fontWeight: "700" }}>{formatVnd(g.price)}</T><Small>Tiếp cận khoảng {g.reach.toLocaleString("vi-VN")} người</Small>
              <Button title={p.promo?.id === g.id ? "Đang chạy" : "Mua gói (mô phỏng)"} variant={p.promo?.id === g.id ? "secondary" : "primary"} disabled={!!p.promo} onPress={() => buy(g.id, g.reach)} />
            </View>
          ))}
          {p.promo && (
            <View style={{ gap: space[2] }}>
              <Small>Số người đã tiếp cận (mô phỏng)</Small>
              <T style={{ fontWeight: "700", fontSize: 22, color: color.navy }}>{p.promo.reached.toLocaleString("vi-VN")} / {p.promo.reach.toLocaleString("vi-VN")}</T>
              <Button title="Cập nhật số liệu" icon="refresh" variant="secondary" onPress={() => app.patchLawyerProfile({ promo: { ...p.promo!, reached: Math.min(p.promo!.reach, p.promo!.reached + Math.round(p.promo!.reach * 0.12)) } })} />
            </View>
          )}
        </Card>
      )}
    </Screen>
  );
}
