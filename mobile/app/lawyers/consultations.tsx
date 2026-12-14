import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Button, Card, Disclaimer, Empty, H2, Muted, Row, Small } from "../../src/components/ui";
import Icon from "../../src/components/Icon";
import { allLawyers } from "../../src/shared/lib/lawyers";
import { fmtDateTime, uid } from "../../src/shared/lib/format";
import { useApp } from "../../src/shared/state/context";
import { color, font, radius, space, TAP } from "../../src/theme";

export default function Consultations() {
  const app = useApp();
  const router = useRouter();
  const p = useLocalSearchParams<{ open?: string }>();
  const [open, setOpen] = useState(p.open ?? "");
  const [text, setText] = useState("");
  const current = app.consultations.find((c) => c.id === open) ?? app.consultations[0];
  const send = () => {
    if (!current || !text.trim()) return;
    const id = current.id;
    app.addMessage(id, { id: uid("m"), from: "user", text: text.trim(), at: new Date().toISOString() });
    setText("");
    setTimeout(() => app.addMessage(id, { id: uid("m"), from: "lawyer", text: "Phản hồi minh hoạ: Tôi đã nhận được thông tin. Tôi sẽ xem tài liệu và trao đổi chi tiết hơn với bạn.", at: new Date().toISOString() }), 1200);
  };
  return (
    <Screen title="Lịch tư vấn của tôi">
      {app.consultations.length === 0 ? <Empty icon="event_busy" title="Bạn chưa có lịch tư vấn nào" desc="Gửi câu hỏi hoặc đặt lịch với một luật sư để bắt đầu." action={<Button title="Hỏi luật sư" onPress={() => router.push("/lawyers/ask")} />} /> : (
        <>
          <Row>{app.consultations.map((c) => (
            <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: c.id === current?.id }} onPress={() => setOpen(c.id)} style={{ minHeight: TAP, justifyContent: "center", paddingHorizontal: space[3], borderRadius: radius.md, borderWidth: 1, borderColor: c.id === current?.id ? color.emerald : color.line, backgroundColor: color.white }}>
              <Text style={{ fontFamily: font.semibold, color: color.navy }}>{c.topic}</Text>
              <Small>{c.kind === "booking" ? "Lịch hẹn" : "Câu hỏi"} | {c.status}</Small>
            </Pressable>
          ))}</Row>
          {current && (
            <Card style={{ gap: space[3] }}>
              <H2>{current.topic}</H2>
              <Muted>{allLawyers.find((x) => x.id === current.lawyerId)?.name}{current.when ? ` | Lịch hẹn: ${fmtDateTime(current.when)}` : ""}</Muted>
              <Badge tone="ok">{current.status}</Badge>
              {!!current.summary && <View style={{ flexDirection: "row", gap: space[2], backgroundColor: color.surface2, padding: space[3], borderRadius: radius.md }}><Icon name="summarize" size={18} /><Text style={{ flex: 1, fontFamily: font.regular, color: color.ink }}>{current.summary}</Text></View>}
              {current.messages.map((m) => (
                <View key={m.id} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "88%", padding: space[3], borderRadius: radius.md, backgroundColor: m.from === "user" ? color.navy : color.surface2 }}>
                  <Text style={{ fontFamily: font.regular, color: m.from === "user" ? color.white : color.ink }}>{m.text}</Text>
                  <Text style={{ fontFamily: font.regular, fontSize: 11, color: m.from === "user" ? color.onDark : color.muted }}>{fmtDateTime(m.at.replace("Z", ""))}</Text>
                </View>
              ))}
              <View style={{ flexDirection: "row", gap: space[2] }}>
                <TextInput accessibilityLabel="Tin nhắn cho luật sư" value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Nhập tin nhắn" placeholderTextColor={color.muted} style={{ flex: 1, minHeight: TAP, borderWidth: 1, borderColor: color.line, borderRadius: radius.pill, paddingHorizontal: space[4], fontFamily: font.regular, fontSize: 16, color: color.ink }} />
                <Button title="Gửi" icon="send" disabled={!text.trim()} onPress={send} />
              </View>
              <Button title={current.saved ? "Đã lưu nội dung tư vấn" : "Lưu nội dung tư vấn"} icon={current.saved ? "bookmark_added" : "bookmark_add"} variant={current.saved ? "secondary" : "ghost"} onPress={() => app.toggleSaved(current.id)} />
              <Disclaimer />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
