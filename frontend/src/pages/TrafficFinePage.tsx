import { useState } from "react";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import SampleTag from "../components/common/SampleTag";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import SelectField from "../components/ui/SelectField";
import { vehicleTypes, violations } from "../data/utilities";

export default function TrafficFinePage() {
  const [vehicle, setVehicle] = useState("");
  const [act, setAct] = useState("");
  const [shown, setShown] = useState(false);
  return (
    <main>
      <PageHead title="Tính mức phạt giao thông" desc="Chọn loại phương tiện và hành vi. Kết quả trong bản demo là dữ liệu minh hoạ, chưa phải mức phạt thật." crumbs={[{ label: "Tiện ích", to: "/tien-ich" }, { label: "Mức phạt giao thông" }]} />
      <div className="container page-body split">
        <form className="ui-card stack" onSubmit={(e) => { e.preventDefault(); setShown(!!vehicle && !!act); }}>
          <SampleTag />
          <SelectField label="Loại phương tiện" value={vehicle} onChange={(e) => { setVehicle(e.target.value); setShown(false); }} placeholder="Chọn loại phương tiện" options={vehicleTypes.map((v) => ({ value: v, label: v }))} />
          <SelectField label="Hành vi vi phạm" value={act} onChange={(e) => { setAct(e.target.value); setShown(false); }} placeholder="Chọn hành vi" options={violations.map((v) => ({ value: v, label: v }))} />
          <Button type="submit" icon="calculate" disabled={!vehicle || !act}>Xem thông tin</Button>
        </form>
        <aside className="aside" aria-live="polite">
          {shown ? (
            <div className="ui-card stack-sm">
              <h2>Kết quả minh hoạ</h2>
              <dl className="meta-grid"><div><dt>Phương tiện</dt><dd>{vehicle}</dd></div><div><dt>Hành vi</dt><dd>{act}</dd></div></dl>
              <p className="notice" style={{ margin: 0 }}><Icon name="info" /> Mức phạt: [chưa có dữ liệu thật, cần đối chiếu nghị định xử phạt hiện hành]. Hình thức xử phạt bổ sung: [dữ liệu minh hoạ].</p>
              <p className="muted small" style={{ margin: 0 }}>Hãy tra cứu văn bản gốc tại mục Văn bản pháp luật hoặc hỏi AI để có căn cứ.</p>
            </div>
          ) : <div className="ui-card"><p className="muted" style={{ margin: 0 }}>Chọn phương tiện và hành vi rồi bấm "Xem thông tin".</p></div>}
          <Disclaimer />
        </aside>
      </div>
    </main>
  );
}
