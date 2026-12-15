import { useState } from "react";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import SampleTag from "../components/common/SampleTag";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import TextField from "../components/ui/TextField";

type Result = { plate: string; violations: { time: string; place: string; act: string }[] } | null;
const PLATE = /^[0-9]{2}[A-Z]{1,2}-?[0-9]{3,5}(\.[0-9]{2})?$/;

export default function PlateLookupPage() {
  const [plate, setPlate] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = plate.trim().toUpperCase().replace(/\s/g, "");
    if (!PLATE.test(p)) { setErr("Biển số chưa đúng định dạng. Ví dụ: 30A-12345"); setRes(null); return; }
    setErr(""); setBusy(true); setRes(null);
    setTimeout(() => {
      const last = Number(p.replace(/\D/g, "").slice(-1));
      setRes({ plate: p, violations: last % 2 === 0 ? [] : [{ time: "[ngày giờ minh hoạ]", place: "[địa điểm minh hoạ]", act: "[hành vi minh hoạ]" }] });
      setBusy(false);
    }, 900);
  };

  return (
    <main>
      <PageHead title="Tra cứu phạt nguội" desc="Nhập biển số để kiểm tra. Kết quả trong bản demo là dữ liệu minh hoạ, không kết nối hệ thống thật." crumbs={[{ label: "Tiện ích", to: "/tien-ich" }, { label: "Phạt nguội" }]} />
      <div className="container page-body split">
        <form className="ui-card stack" onSubmit={submit} noValidate>
          <SampleTag />
          <TextField label="Biển số xe" value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="30A-12345" error={err || undefined} hint="Quy ước demo: số cuối là chẵn thì không có vi phạm, là lẻ thì có một vi phạm minh hoạ." />
          <Button type="submit" icon="search" loading={busy} disabled={!plate.trim()}>Tra cứu</Button>
        </form>
        <aside className="aside" aria-live="polite">
          {busy && <div className="ui-card"><span className="typing"><i /><i /><i /></span> Đang tra cứu...</div>}
          {res && (
            <div className="ui-card stack-sm">
              <h2>Biển số {res.plate}</h2>
              {res.violations.length === 0 ? <p><Icon name="check_circle" filled /> Không có vi phạm (kết quả minh hoạ).</p> : res.violations.map((v, i) => (
                <div key={i} className="flag"><Icon name="flag" /><div><strong>Vi phạm {i + 1} (minh hoạ)</strong><p>Thời gian: {v.time}</p><p>Địa điểm: {v.place}</p><p>Hành vi: {v.act}</p><p>Mức phạt: [chưa có dữ liệu thật]</p></div></div>
              ))}
            </div>
          )}
          <Disclaimer />
        </aside>
      </div>
    </main>
  );
}
