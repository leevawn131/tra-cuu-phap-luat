import { useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { Keyboard, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import type { ScrollViewInstance } from "react-native";
import { Bubble } from "../Cite";
import Quota from "./Quota";
import Upgrade from "../Upgrade";
import Icon from "../Icon";
import { Button, Chip, Disclaimer, H3, Muted, Row } from "../ui";
import { ask } from "../../api/ai";
import { AuthError } from "../../api/auth";
import { starterQuestions } from "../../shared/data/chat";
import { uid } from "../../shared/lib/format";
import { useApp } from "../../shared/state/context";
import { color, font, radius, space, TAP } from "../../theme";

export default function Chat({ initialQuestion }: { initialQuestion: string }) {
  const app = useApp();
  const [input, setInput] = useState(initialQuestion);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const out = app.questionsLeft === 0;
  const router = useRouter();
  const box = useRef<ComponentRef<typeof View>>(null);
  const [kbPad, setKbPad] = useState(0);
  const kbPadRef = useRef(0);
  kbPadRef.current = kbPad;

  // Đẩy ô nhập lên ngay trên bàn phím. Android (edge-to-edge, Expo Go) không tự co màn hình,
  // nên tự đo: phần khung chat bị bàn phím che = đáy khung trừ mép trên bàn phím.
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      box.current?.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        const bottom = y + h + kbPadRef.current;
        setKbPad(Math.max(0, bottom - e.endCoordinates.screenY));
      });
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    });
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setKbPad(0));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    if (!app.user) { Keyboard.dismiss(); router.push("/login"); return; }
    if (!app.consumeQuestion()) return;
    setInput(""); setFailed(null);
    app.setChat((p) => [...p, { id: uid("u"), role: "user", text: q }]);
    setBusy(true);
    try {
      const a = await ask(q);
      const text = [a.notice, a.text, a.sample ? "(Câu trả lời mẫu, dữ liệu minh hoạ)" : null].filter(Boolean).join("\n\n");
      app.setChat((p) => [...p, { id: uid("a"), role: "assistant", text, citations: a.citations, followUps: a.followUps, suggestLawyer: a.suggestLawyer }]);
      app.setLegalContext({ topic: q, summary: a.text.slice(0, 220) });
    } catch (e) {
      if (e instanceof AuthError) app.setChat((p) => [...p, { id: uid("a"), role: "assistant", text: e.message }]);
      else setFailed(q);
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  return (
    <View ref={box} style={{ flex: 1, paddingBottom: kbPad }}>
      <View style={{ paddingBottom: space[2], flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Quota />
        {app.chat.length > 0 && <Button title="Xoá" variant="ghost" icon="delete" onPress={() => app.setChat(() => [])} />}
      </View>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: space[3], paddingBottom: space[3] }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {app.chat.length === 0 && !busy && (
          <View style={{ alignItems: "center", gap: space[2], paddingVertical: space[5] }}>
            <Icon name="smart_toy" size={44} tint={color.emerald700} />
            <H3>Bạn muốn hỏi điều gì?</H3>
            <Muted style={{ textAlign: "center" }}>Hỏi bằng lời thường. Câu trả lời luôn kèm căn cứ để bạn tự kiểm chứng.</Muted>
            <Row style={{ justifyContent: "center" }}>{starterQuestions.map((s) => <Chip key={s} label={s} onPress={() => void send(s)} />)}</Row>
          </View>
        )}
        {app.chat.map((m) => <Bubble key={m.id} m={m} onFollowUp={out ? undefined : (f) => void send(f)} />)}
        {busy && <View style={{ alignSelf: "flex-start", backgroundColor: color.surface2, padding: space[3], borderRadius: radius.lg }}><Text accessibilityLabel="Đang trả lời" style={{ fontFamily: font.medium, color: color.muted }}>Đang trả lời...</Text></View>}
        {failed && <View style={{ gap: space[2] }}><Muted>Không gửi được câu hỏi do lỗi mạng.</Muted><Button title="Thử lại" icon="refresh" variant="secondary" onPress={() => void send(failed)} /></View>}
        {out && <Upgrade title="Bạn đã dùng hết lượt hỏi hôm nay" desc="Còn 0 câu hôm nay. Lượt hỏi được làm mới vào ngày mai, hoặc nâng cấp gói để có thêm lượt hỏi mỗi ngày." />}
        <Disclaimer />
      </ScrollView>
      <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[2] }}>
        <TextInput accessibilityLabel="Câu hỏi của bạn" value={input} onChangeText={setInput} editable={!out && !busy} onSubmitEditing={() => void send(input)} returnKeyType="send"
          placeholder={out ? "Đã hết lượt hôm nay" : "Nhập câu hỏi pháp luật"} placeholderTextColor={color.muted}
          style={{ flex: 1, minHeight: TAP, borderWidth: 1, borderColor: color.line, borderRadius: radius.pill, paddingHorizontal: space[4], fontFamily: font.regular, fontSize: 16, backgroundColor: color.white, color: color.ink }} />
        <Pressable accessibilityRole="button" accessibilityLabel="Gửi câu hỏi" disabled={out || busy || !input.trim()} onPress={() => void send(input)}
          style={{ width: TAP, height: TAP, borderRadius: TAP / 2, backgroundColor: color.emerald700, alignItems: "center", justifyContent: "center", opacity: out || busy || !input.trim() ? 0.4 : 1 }}><Icon name="send" tint={color.white} size={22} /></Pressable>
      </View>
    </View>
  );
}
