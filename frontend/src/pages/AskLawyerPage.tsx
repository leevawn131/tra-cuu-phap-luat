import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import Icon from "../components/ui/Icon";
import SelectField from "../components/ui/SelectField";
import TextField from "../components/ui/TextField";
import TextArea from "../components/ui/TextArea";
import { useQueryParam } from "../hooks/useQueryParam";
import { allLawyers } from "../lib/lawyers";
import { addDays, todayISO, uid } from "../lib/format";
import { useApp } from "../state/context";
import type { Consultation } from "../types";

const slots = ["08:30", "09:30", "10:30", "14:00", "15:00", "16:00"];

export default function AskLawyerPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [lawyerParam] = useQueryParam("lawyer");
  const [modeParam] = useQueryParam("mode");
  const [lawyerId, setLawyerId] = useState(lawyerParam || "");
  const [mode, setMode] = useState<"question" | "booking">(modeParam === "booking" ? "booking" : "question");
  const [topic, setTopic] = useState(app.legalContext?.topic ?? "");
  const [summary, setSummary] = useState(app.legalContext?.summary ?? "");
  const [question, setQuestion] = useState("");
  const [date, setDate] = useState(addDays(todayISO(), 1));
  const [slot, setSlot] = useState(slots[0]);
  const [sending, setSending] = useState(false);
  const [touched, setTouched] = useState(false);

  const lawyer = allLawyers.find((l) => l.id === lawyerId);
  const errors = {
    lawyer: !lawyerId ? "Hãy chọn một luật sư" : "",
    question: !question.trim() ? "Hãy nhập nội dung bạn muốn hỏi" : "",
    date: mode === "booking" && date < todayISO() ? "Ngày hẹn phải từ hôm nay trở đi" : "",
  };
  const bad = Object.values(errors).some(Boolean);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (bad) return;
    setSending(true);
    setTimeout(() => {
      const now = new Date().toISOString();
      const c: Consultation = {
        id: uid("tv"), lawyerId, kind: mode, topic: topic || "Câu hỏi pháp lý", summary,
        when: mode === "booking" ? `${date}T${slot}` : undefined,
        status: mode === "booking" ? "Đã xác nhận" : "Đã gửi", saved: false, priority: app.plan === "business", createdAt: now,
        messages: [{ id: uid("m"), from: "user", text: question.trim(), at: now }],
      };
      app.addConsultation(c);
      navigate(`/ho-tro/lich-tu-van?open=${c.id}`);
    }, 700);
  };

  return (
    <main>
      <PageHead title="Hỏi luật sư" desc="Gửi câu hỏi hoặc đặt lịch tư vấn. Tóm tắt vấn đề được tự điền để bạn không phải kể lại từ đầu." crumbs={[{ label: "Hỗ trợ pháp lý", to: "/ho-tro/luat-su" }, { label: "Hỏi luật sư" }]} />
      <div className="container page-body split">
        <form className="ui-card stack" onSubmit={submit} noValidate>
          <div className="chips-row" role="group" aria-label="Hình thức">
            <Chip active={mode === "question"} onClick={() => setMode("question")}>Gửi câu hỏi</Chip>
            <Chip active={mode === "booking"} onClick={() => setMode("booking")}>Đặt lịch tư vấn</Chip>
          </div>
          <SelectField label="Luật sư" value={lawyerId} onChange={(e) => setLawyerId(e.target.value)} placeholder="Chọn luật sư"
            options={allLawyers.map((l) => ({ value: l.id, label: `${l.name} - ${l.area}` }))} />
          {touched && errors.lawyer && <p role="alert" className="small" style={{ color: "var(--c-danger)", margin: 0 }}>{errors.lawyer}</p>}
          {lawyer && <p className="muted small" style={{ margin: 0 }}>Lĩnh vực: {lawyer.fields.join(", ")}. <Link to={`/ho-tro/luat-su/${lawyer.id}`}>Xem hồ sơ</Link></p>}
          <TextField label="Chủ đề" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ví dụ: Hợp đồng thuê nhà" />
          <TextArea label="Tóm tắt vấn đề (tự điền từ cuộc trò chuyện với AI, bạn có thể sửa)" value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} hint={app.legalContext ? "Tự điền từ câu hỏi gần nhất của bạn." : "Chưa có cuộc trò chuyện nào, bạn có thể tự nhập."} />
          <TextArea label="Nội dung muốn hỏi" value={question} onChange={(e) => setQuestion(e.target.value)} rows={5} error={touched ? errors.question : undefined} />
          {mode === "booking" && (
            <div className="form-grid">
              <TextField label="Ngày hẹn" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} error={touched ? errors.date : undefined} />
              <SelectField label="Giờ hẹn" value={slot} onChange={(e) => setSlot(e.target.value)} options={slots.map((s) => ({ value: s, label: s }))} />
            </div>
          )}
          <Disclaimer />
          <Button type="submit" size="lg" icon={mode === "booking" ? "event_available" : "send"} loading={sending}>{mode === "booking" ? "Đặt lịch" : "Gửi câu hỏi"}</Button>
        </form>
        <aside className="aside"><div className="ui-card stack-sm"><h2><Icon name="info" /> Lưu ý</h2>
          <p className="muted small" style={{ margin: 0 }}>Phí tư vấn tính riêng theo từng vụ việc, không nằm trong các gói. Luật sư sẽ báo phí trước khi bắt đầu. Trong bản demo, luật sư trả lời tự động (dữ liệu minh hoạ).</p></div></aside>
      </div>
    </main>
  );
}
