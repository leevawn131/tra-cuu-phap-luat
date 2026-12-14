import { useState } from "react";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import ContractForm from "../../src/components/ContractForm";
import { Button, Card, Field, H2, Muted, T } from "../../src/components/ui";
import { canUse } from "../../src/shared/config/plans";
import { uid } from "../../src/shared/lib/format";
import { extractContract } from "../../src/shared/lib/extract";
import type { Extracted } from "../../src/shared/lib/extract";
import { sampleText } from "../../src/shared/lib/summarize";
import { useApp } from "../../src/shared/state/context";
import type { UserContract } from "../../src/shared/types";
import { color, space } from "../../src/theme";

export default function AddContract() {
  const app = useApp();
  const router = useRouter();
  const [phase, setPhase] = useState<"pick" | "reading" | "confirm">("pick");
  const [paste, setPaste] = useState("");
  const [ex, setEx] = useState<Extracted | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  if (!canUse(app.plan, "myContracts")) return <Screen title="Thêm hợp đồng"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để thêm hợp đồng và nhận nhắc hạn." /></Screen>;

  const run = (text: string, name: string, why: string) => {
    setError(""); setPhase("reading"); setNote(why);
    setTimeout(() => { setEx(extractContract(text, name)); setPhase("confirm"); }, 1200);
  };
  const demoNote = "Bản demo chưa đọc được PDF, Word hoặc ảnh thật: thông tin dưới đây trích từ văn bản mẫu. Hãy dán nội dung để trích xuất thật.";
  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*", "text/plain"] });
    if (r.canceled || !r.assets[0]) return;
    const a = r.assets[0];
    if (/\.txt$/i.test(a.name)) {
      try { run(await (await fetch(a.uri)).text(), a.name, "Đã đọc nội dung tệp văn bản."); } catch { setError("Không đọc được tệp."); }
    } else run(sampleText, a.name, demoNote);
  };
  const camera = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) { setError("Bạn chưa cho phép dùng camera."); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!r.canceled) run(sampleText, "Hợp đồng chụp ảnh", demoNote);
  };
  const save = (c: UserContract) => { app.addContract(c); router.replace(`/contract/${c.id}` as never); };

  return (
    <Screen title="Thêm hợp đồng">
      {phase === "pick" && (
        <>
          <Card style={{ gap: space[3] }}>
            <H2>Dán nội dung hợp đồng</H2>
            <Field label="Nội dung" value={paste} onChangeText={setPaste} multiline placeholder="Dán hợp đồng, mỗi điều bắt đầu bằng “Điều 1.”" />
            <Button title="Trích xuất thông tin" icon="manage_search" disabled={!paste.trim()} onPress={() => run(paste, "Hợp đồng dán vào", "Đã trích xuất từ nội dung bạn dán.")} />
            <Button title="Dùng văn bản mẫu" variant="ghost" onPress={() => setPaste(sampleText)} />
          </Card>
          <Card style={{ gap: space[3] }}>
            <H2>Hoặc chụp ảnh, chọn tệp</H2>
            <Muted>Tệp .txt được đọc thật. PDF, Word, ảnh: bản demo dùng nội dung mẫu.</Muted>
            <Button title="Chụp ảnh hợp đồng" icon="photo_camera" onPress={() => void camera()} />
            <Button title="Chọn tệp" icon="upload_file" variant="secondary" onPress={() => void pickFile()} />
            {!!error && <T style={{ color: color.danger }}>{error}</T>}
          </Card>
        </>
      )}
      {phase === "reading" && <Card><H2>Đang đọc và trích xuất thông tin...</H2></Card>}
      {phase === "confirm" && ex && (
        <>
          <Muted>{note} Mục có nhãn “Cần kiểm tra” là nơi hệ thống chưa chắc chắn.</Muted>
          <ContractForm initial={{ ...ex, id: uid("hd"), notes: "" }} uncertain={ex.uncertain} submitLabel="Lưu hợp đồng" onSubmit={save} onCancel={() => setPhase("pick")} />
        </>
      )}
    </Screen>
  );
}
