import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import AsyncView from "../components/common/AsyncView";
import LawyerCard from "../components/common/LawyerCard";
import SelectField from "../components/ui/SelectField";
import Icon from "../components/ui/Icon";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { lawyerAreas, lawyerFields } from "../data/lawyers";
import { withMine } from "../lib/lawyers";
import { useApp } from "../state/context";

export default function LawyersPage() {
  const app = useApp();
  const [field, setField] = useState("");
  const [area, setArea] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.listLawyers(field, area), `${field}|${area}`);
  const list = data ? withMine(data, app.lawyerProfile, { field, area }) : undefined;
  return (
    <main>
      <PageHead
        icon="gavel"
        title="Tìm luật sư"
        desc="Chọn luật sư theo lĩnh vực và khu vực. Phí tư vấn tính riêng theo từng vụ việc, không nằm trong các gói."
        crumbs={[{ label: "Hỗ trợ pháp lý", to: "/ho-tro/luat-su" }, { label: "Tìm luật sư" }]}
        actions={
          <div className="row">
            <Link className="ui-btn ui-btn--primary" to="/ho-tro/hoi-luat-su"><Icon name="chat" size={20} /> Hỏi / đặt lịch luật sư</Link>
            <Link className="ui-btn ui-btn--secondary" to="/ho-tro/lich-tu-van"><Icon name="event" size={20} /> Lịch tư vấn của tôi</Link>
          </div>
        }
      />
      <div className="container page-body">
        <div className="toolbar">
          <SelectField label="Lĩnh vực" value={field} onChange={(e) => setField(e.target.value)} placeholder="Tất cả" options={lawyerFields.map((f) => ({ value: f, label: f }))} />
          <SelectField label="Khu vực" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Tất cả" options={lawyerAreas.map((f) => ({ value: f, label: f }))} />
        </div>
        <p className="muted small">Hồ sơ dưới đây là dữ liệu minh hoạ. Thẻ có nhãn "Quảng cáo" là vị trí quảng cáo, không ảnh hưởng đến nội dung trả lời của chatbot.</p>
        <AsyncView loading={loading} error={error} data={list} retry={retry} empty={{ title: "Chưa có luật sư phù hợp", description: "Thử chọn lĩnh vực hoặc khu vực khác." }}>
          {(items) => <div className="cards cards--2">{items.map((l) => <LawyerCard key={l.id} l={l} />)}</div>}
        </AsyncView>
      </div>
    </main>
  );
}
