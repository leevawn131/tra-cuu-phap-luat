import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Button, Card, Chip, Disclaimer, Field, H3, Muted, Row, T } from "../../src/components/ui";
import { allLawyers } from "../../src/shared/lib/lawyers";
import { addDays, todayISO, uid } from "../../src/shared/lib/format";
import { useApp } from "../../src/shared/state/context";
import type { Consultation } from "../../src/shared/types";
import { color, space } from "../../src/theme";

const slots = ["08:30", "09:30", "10:30", "14:00", "15:00", "16:00"];

export default function Ask() {
  const app = useApp();
  const router = useRouter();
  const p = useLocalSearchParams<{ lawyer?: string; mode?: string }>();
  const [lawyerId, setLawyerId] = useState(p.lawyer ?? "");
  const [mode, setMode] = useState<"question" | "booking">(p.mode === "booking" ? "booking" : "question");
  const [topic, setTopic] = useState(app.legalContext?.topic ?? "");
  const [summary, setSummary] = useState(app.legalContext?.summary ?? "");
  const [question, setQuestion] = useState("");
  const [date, setDate] = useState(addDays(todayISO(), 1));
  const [slot, setSlot] = useState(slots[0]);
  const [sending, setSending] = useState(false);
  const [touched, setTouched] = useState(false);
  const errors = { lawyer: !lawyerId ? "Hãy chọn một luật sư" : "", question: !question.trim() ? "Hãy nhập nội dung bạn muốn hỏi" : "", date: mode === "booking" && date < todayISO() ? "Ngày hẹn phải từ hôm nay trở đi" : "" };
  const bad = Object.values(errors).some(Boolean);
  const submit = () => {
    setTouched(true);
    if (bad) return;
    setSending(true);
    setTimeout(() => {
      const now = new Date().toISOString();
      const c: Consultation = { id: uid("tv"), lawyerId, kind: mode, topic: topic || "Câu hỏi pháp lý", summary, when: mode === "booking" ? `${date}T${slot}` : undefined, status: mode === "booking" ? "Đã xác nhận" : "Đã gửi", saved: false, createdAt: now, messages: [{ id: uid("m"), from: "user", text: question.trim(), at: now }] };
      app.addConsultation(c);
      router.replace(`/lawyers/consultations?open=${c.id}` as never);
    }, 700);
  };
  return (
    <Screen title="Hỏi luật sư">
      <Muted>Tóm tắt vấn đề được tự điền từ cuộc trò chuyện với AI để bạn không phải kể lại từ đầu.</Muted>
      <Row><Chip label="Gửi câu hỏi" active={mode === "question"} onPress={() => setMode("question")} /><Chip label="Đặt lịch tư vấn" active={mode === "booking"} onPress={() => setMode("booking")} /></Row>
      <Card style={{ gap: space[3] }}>
        <H3>Chọn luật sư</H3>
        <View style={{ gap: space[2] }}>{allLawyers.map((l) => <Chip key={l.id} label={`${l.name} - ${l.area}`} active={lawyerId === l.id} onPress={() => setLawyerId(l.id)} />)}</View>
        {touched && !!errors.lawyer && <T style={{ color: color.danger }}>{errors.lawyer}</T>}
      </Card>
      <Field label="Chủ đề" value={topic} onChangeText={setTopic} placeholder="Ví dụ: Hợp đồng thuê nhà" />
      <Field label="Tóm tắt vấn đề (bạn có thể sửa)" value={summary} onChangeText={setSummary} multiline hint={app.legalContext ? "Tự điền từ câu hỏi gần nhất của bạn." : "Chưa có cuộc trò chuyện nào, bạn có thể tự nhập."} />
      <Field label="Nội dung muốn hỏi" value={question} onChangeText={setQuestion} multiline error={touched ? errors.question : undefined} />
      {mode === "booking" && (
        <Card style={{ gap: space[3] }}>
          <Field label="Ngày hẹn (YYYY-MM-DD)" value={date} onChangeText={setDate} error={touched ? errors.date : undefined} />
          <T style={{ fontWeight: "600" }}>Giờ hẹn</T>
          <Row>{slots.map((s) => <Chip key={s} label={s} active={slot === s} onPress={() => setSlot(s)} />)}</Row>
        </Card>
      )}
      <Disclaimer />
      <Muted style={{ fontSize: 13 }}>Phí tư vấn tính riêng theo từng vụ việc. Trong bản demo, luật sư trả lời tự động (dữ liệu minh hoạ).</Muted>
      <Button title={mode === "booking" ? "Đặt lịch" : "Gửi câu hỏi"} size="lg" icon={mode === "booking" ? "event_available" : "send"} loading={sending} onPress={submit} />
    </Screen>
  );
}
