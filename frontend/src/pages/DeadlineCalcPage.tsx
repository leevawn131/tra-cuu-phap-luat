import { useState } from "react";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import SelectField from "../components/ui/SelectField";
import TextField from "../components/ui/TextField";
import { fmtDate, todayISO } from "../lib/format";

function addPeriod(iso: string, n: number, unit: string): string {
  const d = new Date(iso);
  if (unit === "day") d.setDate(d.getDate() + n);
  else if (unit === "month") d.setMonth(d.getMonth() + n);
  else d.setFullYear(d.getFullYear() + n);
  return d.toISOString().slice(0, 10);
}

export default function DeadlineCalcPage() {
  const [start, setStart] = useState(todayISO());
  const [n, setN] = useState("");
  const [unit, setUnit] = useState("year");
  const [out, setOut] = useState("");
  const num = Number(n);
  const bad = !start || !(num > 0);
  return (
    <main>
      <PageHead title="Tính thời hiệu" desc="Tính ngày hết thời hiệu từ ngày bắt đầu và khoảng thời gian bạn nhập. Công cụ không tự xác định thời hiệu theo luật." crumbs={[{ label: "Tiện ích", to: "/tien-ich" }, { label: "Tính thời hiệu" }]} />
      <div className="container page-body split">
        <form className="ui-card stack" onSubmit={(e) => { e.preventDefault(); if (!bad) setOut(addPeriod(start, num, unit)); }}>
          <TextField label="Ngày bắt đầu tính" type="date" value={start} onChange={(e) => { setStart(e.target.value); setOut(""); }} />
          <div className="form-grid">
            <TextField label="Khoảng thời gian" type="number" min={1} value={n} onChange={(e) => { setN(e.target.value); setOut(""); }} hint="Nhập theo quy định của văn bản bạn đang xem." />
            <SelectField label="Đơn vị" value={unit} onChange={(e) => { setUnit(e.target.value); setOut(""); }} options={[{ value: "day", label: "Ngày" }, { value: "month", label: "Tháng" }, { value: "year", label: "Năm" }]} />
          </div>
          <Button type="submit" icon="calculate" disabled={bad}>Tính ngày hết hạn</Button>
        </form>
        <aside className="aside" aria-live="polite">
          {out ? <div className="ui-card stack-sm"><h2>Kết quả</h2><p style={{ fontSize: 24, margin: 0 }}><Icon name="event" /> <strong>{fmtDate(out)}</strong></p><p className="muted small" style={{ margin: 0 }}>Cách tính: ngày bắt đầu cộng khoảng thời gian bạn nhập, không xét ngày nghỉ hay quy định đặc thù.</p></div>
            : <div className="ui-card"><p className="muted" style={{ margin: 0 }}>Nhập thông tin rồi bấm tính.</p></div>}
          <Disclaimer />
        </aside>
      </div>
    </main>
  );
}
