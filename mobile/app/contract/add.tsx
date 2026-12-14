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
import { AuthError, DEMO } from "../../src/api/auth";
import { extractOnServer, uploadFile } from "../../src/api/ai";

export default function AddContract() {
  const app = useApp();
  const router = useRouter();
  const [phase, setPhase] = useState<"pick" | "reading" | "confirm">("pick");
  const [paste, setPaste] = useState("");
  const [ex, setEx] = useState<Extracted | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  if (!canUse(app.plan, "myContracts")) return <Screen title="Thêm hợp đồng"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để thêm hợp đồng và nhận nhắc hạn." /></Screen>;

  /** Có máy chủ: LLM trích xuất (độ tin cậy từng trường). Không có hoặc lỗi mạng: quy tắc cục bộ. */
  const run = async (text: string, name: string, why: string) => {
    setError(""); setPhase("reading"); setNote(why);
    if (!DEMO) {
      try {
        const r = await extractOnServer(text, name);
        setEx(r);
        setNote(`${why}${r.source === "rules" ? " AI tạm thời không dùng được, thông tin được đọc theo quy tắc." : " Thông tin do AI trích xuất."}`);
        setPhase("confirm");
        return;
      } catch (e) {
        if (e instanceof AuthError) { setError(e.message); setPhase("pick"); return; }
      }
    }
    setEx(extractContract(text, name)); setPhase("confirm");
  };
  const demoNote = "Chế độ dữ liệu mẫu chưa đọc được PDF, Word hoặc ảnh thật: thông tin dưới đây trích từ văn bản mẫu (dữ liệu minh hoạ).";
  const fromFile = async (uri: string, name: string, mime: string) => {
    if (DEMO) { void run(sampleText, name, demoNote); return; }
    if (!/\.(pdf|docx|jpe?g|png|txt)$/i.test(name)) { setError("Định dạng không được hỗ trợ. Hãy chọn PDF, Word (.docx), ảnh JPG, PNG hoặc .txt."); return; }
    setError(""); setPhase("reading"); setNote(`Đang đọc tệp "${name}"`);
    try {
      const r = await uploadFile(uri, name, mime);
      await run(r.text, name, `Đã đọc tệp "${name}"${r.ocrUsed ? " bằng OCR (hãy kiểm tra kỹ)" : ""}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không đọc được tệp."); setPhase("pick");
    }
  };
  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*", "text/plain"] });
    const a = !r.canceled ? r.assets[0] : undefined;
    if (!a) return;
    if (DEMO && /\.txt$/i.test(a.name)) {
      try { void run(await (await fetch(a.uri)).text(), a.name, "Đã đọc nội dung tệp văn bản."); } catch { setError("Không đọc được tệp."); }
    } else void fromFile(a.uri, a.name, a.mimeType ?? "application/octet-stream");
  };
  const camera = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) { setError("Bạn chưa cho phép dùng camera."); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    const a = !r.canceled ? r.assets[0] : undefined;
    if (a) void fromFile(a.uri, a.fileName ?? "hop-dong-chup-anh.jpg", a.mimeType ?? "image/jpeg");
  };
  const save = (c: UserContract) => { app.addContract(c); router.replace(`/contract/${c.id}` as never); };

  return (
    <Screen title="Thêm hợp đồng">
      {phase === "pick" && (
        <>
          <Card style={{ gap: space[3] }}>
            <H2>Dán nội dung hợp đồng</H2>
            <Field label="Nội dung" value={paste} onChangeText={setPaste} multiline placeholder="Dán hợp đồng, mỗi điều bắt đầu bằng “Điều 1.”" />
            <Button title="Trích xuất thông tin" icon="manage_search" disabled={!paste.trim()} onPress={() => void run(paste, "Hợp đồng dán vào", "Đã trích xuất từ nội dung bạn dán.")} />
            <Button title="Dùng văn bản mẫu" variant="ghost" onPress={() => setPaste(sampleText)} />
          </Card>
          <Card style={{ gap: space[3] }}>
            <H2>Hoặc chụp ảnh, chọn tệp</H2>
            <Muted>{DEMO ? "Chế độ dữ liệu mẫu: tệp .txt được đọc thật; PDF, Word, ảnh dùng nội dung mẫu." : "PDF, Word (.docx), ảnh hoặc .txt, tối đa 10 MB. Ảnh được đọc chữ bằng OCR. Cần đồng ý cho AI xử lý hợp đồng."}</Muted>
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
