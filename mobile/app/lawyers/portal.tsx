import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Chip, Field, H2, H3, Muted, Row, Small, T } from "../../src/components/ui";
import { LAWYER_FEES, formatVnd } from "../../src/shared/config/plans";
import { lawyerAreas, lawyerFields } from "../../src/shared/data/lawyers";
import { useApp } from "../../src/shared/state/context";
import { fmtDate, todayISO } from "../../src/shared/lib/format";
import { color, space } from "../../src/theme";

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
      <H3>Phí dành cho luật sư</H3>
      <Muted>• Đăng ký hồ sơ trong danh sách gợi ý luật sư: {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng.</Muted>
      <Muted>• Ưu tiên hiển thị khi người dùng chọn đúng lĩnh vực, khu vực: {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng, tính thêm.</Muted>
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
  const enablePriority = () => app.patchLawyerProfile({ promo: { id: "priority", since: todayISO(), impressions: 0 } });
  return (
    <Screen title="Dành cho luật sư">
      {!p ? (
        <Card style={{ gap: space[3] }}>
          <H2>Đăng ký hồ sơ luật sư</H2>
          <Muted>Phí đăng ký hồ sơ {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng. Thanh toán trong demo là mô phỏng, không thu tiền thật.</Muted>
          <Field label="Họ tên" value={form.name} onChangeText={(v) => set("name", v)} error={touched ? errs.name : undefined} />
          <Field label="Số năm kinh nghiệm" keyboardType="numeric" value={form.years} onChangeText={(v) => set("years", v)} error={touched ? errs.years : undefined} />
          <T style={{ fontWeight: "600" }}>Lĩnh vực</T><Row>{lawyerFields.map((f) => <Chip key={f} label={f} active={form.field === f} onPress={() => set("field", f)} />)}</Row>
          {touched && !!errs.field && <T style={{ color: color.danger }}>{errs.field}</T>}
          <T style={{ fontWeight: "600" }}>Khu vực</T><Row>{lawyerAreas.map((f) => <Chip key={f} label={f} active={form.area === f} onPress={() => set("area", f)} />)}</Row>
          {touched && !!errs.area && <T style={{ color: color.danger }}>{errs.area}</T>}
          <Field label="Giới thiệu ngắn" value={form.bio} onChangeText={(v) => set("bio", v)} multiline />
          <Button title={`Thanh toán ${formatVnd(LAWYER_FEES.registrationPerMonth)} (mô phỏng) và gửi hồ sơ`} icon="payments" size="lg" loading={paying} onPress={register} />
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
          <H2>Ưu tiên hiển thị</H2>
          <Muted>Hồ sơ được ưu tiên khi người dùng chọn đúng lĩnh vực và khu vực của bạn. Phí {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng, tính thêm. Luôn gắn nhãn “Quảng cáo”.</Muted>
          {!p.promo ? <Button title="Bật ưu tiên hiển thị (mô phỏng)" icon="campaign" onPress={enablePriority} /> : (
            <View style={{ gap: space[2] }}>
              <Small>Đang bật từ {fmtDate(p.promo.since)}. Số lượt hiển thị (mô phỏng)</Small>
              <T style={{ fontWeight: "700", fontSize: 22, color: color.navy }}>{p.promo.impressions.toLocaleString("vi-VN")}</T>
              <Button title="Cập nhật số liệu" icon="refresh" variant="secondary" onPress={() => app.patchLawyerProfile({ promo: { ...p.promo!, impressions: p.promo!.impressions + 37 } })} />
              <Button title="Tắt ưu tiên" variant="ghost" onPress={() => app.patchLawyerProfile({ promo: undefined })} />
            </View>
          )}
        </Card>
      )}
    </Screen>
  );
}
