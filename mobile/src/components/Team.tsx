import { useState } from "react";
import { View } from "react-native";
import { Badge, Button, Card, Field, H2, Muted, Row, Small, T } from "./ui";
import { BUSINESS_MAX_MEMBERS, BUSINESS_VOLUME_DISCOUNT } from "../shared/config/plans";
import { fmtDate, todayISO } from "../shared/lib/format";
import { useApp } from "../shared/state/context";
import { space } from "../theme";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Quản lý thành viên trong một đơn vị (gói Doanh nghiệp). */
export default function Team() {
  const app = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const seats = app.team.length + 1;
  const full = seats >= BUSINESS_MAX_MEMBERS;
  const errs = { name: !name.trim() ? "Hãy nhập họ tên" : "", email: !EMAIL_RE.test(email) ? "Email chưa đúng định dạng" : app.team.some((m) => m.email === email.toLowerCase()) ? "Email này đã được thêm" : "" };
  const add = () => {
    setTouched(true);
    if (errs.name || errs.email || full) return;
    app.addMember({ name: name.trim(), email: email.toLowerCase(), addedAt: todayISO() });
    setName(""); setEmail(""); setTouched(false);
  };
  return (
    <Card style={{ gap: space[3] }}>
      <H2>Thành viên trong đơn vị</H2>
      <Muted>Đang dùng {seats}/{BUSINESS_MAX_MEMBERS} tài khoản. Từ {BUSINESS_VOLUME_DISCOUNT.minAccounts} tài khoản được giá ưu đãi theo số lượng (dự kiến).</Muted>
      {seats >= BUSINESS_VOLUME_DISCOUNT.minAccounts && <Badge tone="ok">Đủ điều kiện ưu đãi</Badge>}
      <View><T style={{ fontWeight: "700" }}>{app.user?.name}</T><Small>{app.user?.email} | Quản trị</Small></View>
      {app.team.map((m) => (
        <Row key={m.email} style={{ justifyContent: "space-between", flexWrap: "nowrap" }}>
          <View style={{ flex: 1 }}><T style={{ fontWeight: "600" }}>{m.name}</T><Small>{m.email} | thêm {fmtDate(m.addedAt)}</Small></View>
          <Button title="Xoá" variant="ghost" icon="person_remove" onPress={() => app.removeMember(m.email)} />
        </Row>
      ))}
      <Field label="Họ tên thành viên" value={name} onChangeText={setName} error={touched ? errs.name : undefined} />
      <Field label="Email thành viên" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} error={touched ? errs.email : undefined} />
      <Button title="Thêm thành viên" icon="person_add" disabled={full} onPress={add} />
      <Small>Bản demo: chưa gửi lời mời thật. Gói Doanh nghiệp được ưu tiên kết nối luật sư.</Small>
    </Card>
  );
}
