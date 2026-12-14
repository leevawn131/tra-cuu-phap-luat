import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { Badge, Button, Card, Field, H2, Muted, Row, T } from "../../src/components/ui";
import { canUse } from "../../src/shared/config/plans";
import { addDays, todayISO, uid } from "../../src/shared/lib/format";
import { useApp } from "../../src/shared/state/context";
import type { UserContract } from "../../src/shared/types";
import { color, space } from "../../src/theme";

type Form = { name: string; parties: string; startDate: string; endDate: string; payDay: string; renew: string; key: string };

export default function AddContract() {
  const app = useApp();
  const router = useRouter();
  const [phase, setPhase] = useState<"pick" | "reading" | "confirm">("pick");
  const [form, setForm] = useState<Form>({ name: "", parties: "", startDate: "", endDate: "", payDay: "", renew: "", key: "" });
  const [error, setError] = useState("");
  const set = (k: keyof Form, v: string) => setForm((s) => ({ ...s, [k]: v }));
  if (!canUse(app.plan, "myContracts")) return <Screen title="Thêm hợp đồng"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để thêm hợp đồng và nhận nhắc hạn." /></Screen>;

  const read = (name: string) => {
    setError(""); setPhase("reading");
    setTimeout(() => {
      const t = todayISO();
      setForm({ name: name.replace(/\.[^.]+$/, ""), parties: "Bên A: [chưa chắc chắn] | Bên B: [chưa chắc chắn]", startDate: t, endDate: addDays(t, 365), payDay: addDays(t, 30), renew: "Thông báo trước 30 ngày", key: "Đặt cọc; Gia hạn; Chấm dứt trước hạn" });
      setPhase("confirm");
    }, 1400);
  };
  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*"] });
    if (!r.canceled && r.assets[0]) read(r.assets[0].name);
  };
  const camera = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) { setError("Bạn chưa cho phép dùng camera."); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!r.canceled) read("Hợp đồng chụp ảnh");
  };
  const valid = form.name.trim() && form.startDate && form.endDate && form.endDate >= form.startDate;
  const save = () => {
    const c: UserContract = {
      id: uid("hd"), name: form.name, kind: "Khác", parties: form.parties, startDate: form.startDate, endDate: form.endDate, renewNote: form.renew,
      milestones: [{ id: "m1", label: "Ngày bắt đầu", date: form.startDate, kind: "start" }, ...(form.payDay ? [{ id: "m2", label: "Hạn đóng tiền gần nhất", date: form.payDay, kind: "payment" as const }] : []), { id: "m3", label: "Ngày hết hạn", date: form.endDate, kind: "expire" }],
      keyClauses: form.key.split(";").map((s) => s.trim()).filter(Boolean), clauses: [],
    };
    app.addContract(c);
    router.replace(`/contract/${c.id}` as never);
  };
  return (
    <Screen title="Thêm hợp đồng">
      {phase === "pick" && (
        <Card style={{ gap: space[3] }}>
          <H2>Chụp ảnh hoặc chọn tệp</H2>
          <Muted>Bản demo không đọc tệp thật mà tạo thông tin trích xuất mẫu để bạn kiểm tra.</Muted>
          <Button title="Chụp ảnh hợp đồng" icon="photo_camera" onPress={() => void camera()} />
          <Button title="Chọn tệp" icon="upload_file" variant="secondary" onPress={() => void pickFile()} />
          <Button title="Dùng tệp mẫu" variant="ghost" onPress={() => read("Hợp đồng thuê nhà (tệp mẫu).pdf")} />
          {!!error && <T style={{ color: color.danger }}>{error}</T>}
        </Card>
      )}
      {phase === "reading" && <Card><H2>Đang đọc và trích xuất thông tin...</H2></Card>}
      {phase === "confirm" && (
        <Card style={{ gap: space[3] }}>
          <H2>Kiểm tra thông tin vừa trích xuất</H2>
          <Muted>Mục có nhãn “Cần kiểm tra” là nơi hệ thống chưa chắc chắn. Dữ liệu là minh hoạ.</Muted>
          <Field label="Tên hợp đồng" value={form.name} onChangeText={(v) => set("name", v)} error={!form.name.trim() ? "Hãy nhập tên hợp đồng" : undefined} />
          <View style={{ gap: 4 }}><Row><Badge tone="warn">Cần kiểm tra</Badge></Row><Field label="Bên liên quan" value={form.parties} onChangeText={(v) => set("parties", v)} /></View>
          <Field label="Ngày bắt đầu (YYYY-MM-DD)" value={form.startDate} onChangeText={(v) => set("startDate", v)} />
          <View style={{ gap: 4 }}><Row><Badge tone="warn">Cần kiểm tra</Badge></Row><Field label="Ngày hết hạn (YYYY-MM-DD)" value={form.endDate} onChangeText={(v) => set("endDate", v)} error={form.endDate && form.endDate < form.startDate ? "Ngày hết hạn phải sau ngày bắt đầu" : undefined} /></View>
          <Field label="Hạn đóng tiền gần nhất (YYYY-MM-DD)" value={form.payDay} onChangeText={(v) => set("payDay", v)} />
          <Field label="Thời gian gia hạn" value={form.renew} onChangeText={(v) => set("renew", v)} />
          <Field label="Điều khoản quan trọng (cách nhau bằng dấu chấm phẩy)" value={form.key} onChangeText={(v) => set("key", v)} />
          <Button title="Lưu hợp đồng" icon="save" disabled={!valid} onPress={save} />
        </Card>
      )}
    </Screen>
  );
}
