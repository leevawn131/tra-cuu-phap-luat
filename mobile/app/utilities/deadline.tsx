import { useState } from "react";
import Screen from "../../src/components/Screen";
import { Button, Card, Chip, Disclaimer, Field, H2, Muted, Row, T } from "../../src/components/ui";
import { fmtDate, todayISO } from "../../src/shared/lib/format";
import { space } from "../../src/theme";

function addPeriod(iso: string, n: number, unit: string) {
  const d = new Date(iso);
  if (unit === "day") d.setDate(d.getDate() + n); else if (unit === "month") d.setMonth(d.getMonth() + n); else d.setFullYear(d.getFullYear() + n);
  return d.toISOString().slice(0, 10);
}
export default function Deadline() {
  const [start, setStart] = useState(todayISO());
  const [n, setN] = useState("");
  const [unit, setUnit] = useState("year");
  const [out, setOut] = useState("");
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(start) || !(Number(n) > 0);
  return (
    <Screen title="Tính thời hiệu">
      <Muted>Tính ngày hết thời hiệu từ ngày bắt đầu và khoảng thời gian bạn nhập. Công cụ không tự xác định thời hiệu theo luật.</Muted>
      <Card style={{ gap: space[3] }}>
        <Field label="Ngày bắt đầu tính (YYYY-MM-DD)" value={start} onChangeText={(v) => { setStart(v); setOut(""); }} />
        <Field label="Khoảng thời gian" keyboardType="numeric" value={n} onChangeText={(v) => { setN(v); setOut(""); }} hint="Nhập theo quy định của văn bản bạn đang xem." />
        <T style={{ fontWeight: "600" }}>Đơn vị</T>
        <Row>{[["day", "Ngày"], ["month", "Tháng"], ["year", "Năm"]].map(([k, l]) => <Chip key={k} label={l} active={unit === k} onPress={() => { setUnit(k); setOut(""); }} />)}</Row>
        <Button title="Tính ngày hết hạn" icon="calculate" disabled={bad} onPress={() => setOut(addPeriod(start, Number(n), unit))} />
      </Card>
      {!!out && <Card style={{ gap: space[1] }}><H2>Kết quả</H2><T style={{ fontSize: 24, fontWeight: "700" }}>{fmtDate(out)}</T><Muted>Ngày bắt đầu cộng khoảng thời gian bạn nhập, không xét ngày nghỉ hay quy định đặc thù.</Muted></Card>}
      <Disclaimer />
    </Screen>
  );
}
