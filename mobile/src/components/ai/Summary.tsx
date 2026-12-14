import { useState } from "react";
import { View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import Quota from "./Quota";
import Upgrade from "../Upgrade";
import { Badge, Button, Card, Disclaimer, Field, H2, H3, Muted, Row, Small, T } from "../ui";
import Icon from "../Icon";
import { summarize, sampleText } from "../../shared/lib/summarize";
import type { Summary } from "../../shared/lib/summarize";
import { canUse } from "../../shared/config/plans";
import { useApp } from "../../shared/state/context";
import { color, radius, space } from "../../theme";

const MAX_MB = 10;

export default function SummaryTab() {
  const app = useApp();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Summary | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const canUpload = canUse(app.plan, "summarizeUpload");

  const run = (source: string, label: string, delay = 900) => {
    if (!app.consumeQuestion()) { setError("Bạn đã hết lượt hôm nay. Hãy quay lại vào ngày mai hoặc nâng cấp gói."); return; }
    setError(""); setResult(null); setBusy(true); setNote(label);
    setTimeout(() => { setResult(summarize(source)); setBusy(false); }, delay);
  };

  const fromFile = (name: string, size?: number | null) => {
    if (!/\.(pdf|docx?|jpe?g|png|heic)$/i.test(name)) { setError("Định dạng không được hỗ trợ. Hãy chọn PDF, Word hoặc ảnh."); return; }
    if (size && size > MAX_MB * 1024 * 1024) { setError(`Tài liệu quá dài (hơn ${MAX_MB} MB). Hãy chọn tệp nhỏ hơn hoặc dán một phần nội dung.`); return; }
    run(sampleText, `Tệp "${name}" (bản demo: nội dung được thay bằng văn bản mẫu, chưa đọc tệp thật)`, 1500);
  };
  const pickFile = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*"] });
    if (!r.canceled && r.assets[0]) fromFile(r.assets[0].name, r.assets[0].size);
  };
  const camera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { setError("Bạn chưa cho phép dùng camera. Hãy bật quyền camera trong phần cài đặt."); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!r.canceled && r.assets[0]) fromFile(r.assets[0].fileName ?? "anh-chup.jpg", r.assets[0].fileSize);
  };

  return (
    <View style={{ gap: space[4] }}>
      <Quota />
      <Card style={{ gap: space[3] }}>
        <H2>Dán văn bản cần tóm tắt</H2>
        <Muted>Dán hợp đồng, điều khoản sử dụng hoặc văn bản pháp luật. Mỗi lần tóm tắt tính vào số câu hỏi trong ngày.</Muted>
        <Field label="Nội dung văn bản" value={text} onChangeText={setText} multiline numberOfLines={7} placeholder="Dán nội dung tại đây" />
        <Row><Button title="Tóm tắt" icon="summarize" loading={busy} disabled={!text.trim() || app.questionsLeft === 0} onPress={() => run(text, "Nội dung bạn vừa dán")} /><Button title="Dùng văn bản mẫu" variant="ghost" onPress={() => setText(sampleText)} /></Row>
      </Card>
      {canUpload ? (
        <Card style={{ gap: space[3] }}>
          <Row><H3>Hoặc chụp ảnh, chọn tệp</H3><Badge tone="brand">Premium</Badge></Row>
          <Muted>Chụp ảnh hợp đồng giấy hoặc chọn PDF, Word. Tối đa {MAX_MB} MB.</Muted>
          <Button title="Chụp ảnh hợp đồng" icon="photo_camera" disabled={busy} onPress={() => void camera()} />
          <Button title="Chọn tệp" icon="upload_file" variant="secondary" disabled={busy} onPress={() => void pickFile()} />
        </Card>
      ) : <Upgrade title="Tải tệp hoặc chụp ảnh để tóm tắt là tính năng Premium" desc="Gói Free dùng được bằng cách dán văn bản. Nâng cấp để chụp ảnh, tải PDF hoặc Word." />}
      {!!error && <View accessibilityRole="alert" style={{ flexDirection: "row", gap: space[2], backgroundColor: color.dangerBg, padding: space[3], borderRadius: radius.md }}><Icon name="error" tint={color.danger} /><T style={{ flex: 1, color: color.danger }}>{error}</T></View>}
      {busy && <Muted>Đang đọc tài liệu...</Muted>}
      {result && (
        <Card style={{ gap: space[3] }}>
          <Row><H2>Kết quả tóm tắt</H2><Badge>Bản tóm tắt mẫu (dữ liệu minh hoạ)</Badge></Row>
          <Small>{note}</Small>
          <T><T style={{ fontWeight: "700" }}>Loại văn bản: </T>{result.kind}</T>
          {result.sections.map((s) => <View key={s.label} style={{ backgroundColor: color.surface2, padding: space[3], borderRadius: radius.md }}><Small>{s.label}</Small><T style={{ fontWeight: "600" }}>{s.value}</T></View>)}
          <H3>Điều khoản đáng chú ý</H3>
          {result.flags.length === 0 ? <Muted>Chưa phát hiện điều khoản đáng chú ý trong bản mẫu.</Muted> : result.flags.map((f, i) => (
            <View key={i} style={{ borderLeftWidth: 4, borderLeftColor: f.level === "Cao" ? color.danger : f.level === "Thấp" ? color.info : color.warn, backgroundColor: f.level === "Cao" ? color.dangerBg : f.level === "Thấp" ? color.infoBg : color.warnBg, padding: space[3], borderRadius: radius.sm, gap: 2 }}>
              <T style={{ fontWeight: "700" }}>Mức lưu ý: {f.level}</T><T style={{ fontStyle: "italic" }}>{f.clause}</T><T>{f.note}</T>
            </View>
          ))}
          <Disclaimer />
        </Card>
      )}
    </View>
  );
}
