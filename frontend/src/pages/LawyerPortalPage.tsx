import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import SelectField from "../components/ui/SelectField";
import TextField from "../components/ui/TextField";
import TextArea from "../components/ui/TextArea";
import { LAWYER_FEES, formatVnd } from "../config/plans";
import { lawyerAreas, lawyerFields } from "../data/lawyers";
import { useApp } from "../state/context";
import { fmtDate, todayISO } from "../lib/format";

export default function LawyerPortalPage() {
  const app = useApp();
  const p = app.lawyerProfile;
  const [form, setForm] = useState({ name: app.user?.name ?? "", field: "", area: "", years: "", bio: "" });
  const [touched, setTouched] = useState(false);
  const [paying, setPaying] = useState(false);
  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));
  const errs = { name: !form.name.trim() ? "Hãy nhập họ tên" : "", field: !form.field ? "Hãy chọn lĩnh vực" : "", area: !form.area ? "Hãy chọn khu vực" : "", years: !(Number(form.years) >= 0 && form.years !== "") ? "Hãy nhập số năm kinh nghiệm" : "" };

  if (app.user?.role !== "lawyer") {
    return (
      <main><PageHead title="Dành cho luật sư" desc="Đăng ký hồ sơ để xuất hiện trong danh sách gợi ý và tiếp cận khách hàng." crumbs={[{ label: "Hỗ trợ pháp lý", to: "/ho-tro/luat-su" }, { label: "Dành cho luật sư" }]} />
        <div className="container page-body stack">
          <div className="ui-card stack">
            <h2>Cần tài khoản Luật sư</h2>
            <p style={{ margin: 0 }}>Trang này dành cho tài khoản có vai trò "Luật sư". Khi đăng ký, hãy chọn vai trò Luật sư.</p>
            <div className="row"><Link className="ui-btn ui-btn--primary" to="/dang-ky?role=lawyer">Đăng ký tài khoản Luật sư</Link><Link className="ui-btn ui-btn--secondary" to="/dang-nhap">Đăng nhập</Link></div>
          </div>
          <PromoInfo />
        </div>
      </main>
    );
  }

  const register = (e: React.FormEvent) => {
    e.preventDefault(); setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    setPaying(true);
    setTimeout(() => {
      app.saveLawyerProfile({ ...form, status: "Chờ duyệt" });
      setPaying(false);
      setTimeout(() => app.patchLawyerProfile({ status: "Đã duyệt" }), 3000); // duyệt tự động (mô phỏng)
    }, 900);
  };

  const enablePriority = () => app.patchLawyerProfile({ promo: { id: "priority", since: todayISO(), impressions: 0 } });
  const refresh = () => p?.promo && app.patchLawyerProfile({ promo: { ...p.promo, impressions: p.promo.impressions + 37 } });

  return (
    <main>
      <PageHead title="Dành cho luật sư" desc="Đăng ký hồ sơ theo tháng để xuất hiện trong danh sách gợi ý luật sư, và bật ưu tiên hiển thị khi cần." crumbs={[{ label: "Hỗ trợ pháp lý", to: "/ho-tro/luat-su" }, { label: "Dành cho luật sư" }]} />
      <div className="container page-body stack">
        {!p ? (
          <form className="ui-card stack" onSubmit={register} noValidate>
            <h2>Đăng ký hồ sơ luật sư</h2>
            <p className="muted" style={{ margin: 0 }}>Phí đăng ký hồ sơ {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng để xuất hiện trong danh sách gợi ý luật sư. Thanh toán trong demo là mô phỏng, không thu tiền thật.</p>
            <div className="form-grid">
              <TextField label="Họ tên" value={form.name} onChange={(e) => set("name", e.target.value)} error={touched ? errs.name : undefined} />
              <TextField label="Số năm kinh nghiệm" type="number" min={0} value={form.years} onChange={(e) => set("years", e.target.value)} error={touched ? errs.years : undefined} />
              <SelectField label="Lĩnh vực" value={form.field} onChange={(e) => set("field", e.target.value)} placeholder="Chọn lĩnh vực" options={lawyerFields.map((f) => ({ value: f, label: f }))} />
              <SelectField label="Khu vực" value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="Chọn khu vực" options={lawyerAreas.map((f) => ({ value: f, label: f }))} />
              <TextArea className="full" label="Giới thiệu ngắn" value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} />
            </div>
            {touched && Object.values(errs).some(Boolean) && <p role="alert" className="small" style={{ color: "var(--c-danger)", margin: 0 }}>{Object.values(errs).filter(Boolean).join(". ")}.</p>}
            <p className="muted small" style={{ margin: 0 }}>Ảnh đại diện: chưa hỗ trợ trong bản demo.</p>
            <Button type="submit" size="lg" icon="payments" loading={paying}>Thanh toán tháng đầu {formatVnd(LAWYER_FEES.registrationPerMonth)} (mô phỏng) và gửi hồ sơ</Button>
          </form>
        ) : (
          <div className="ui-card stack" aria-live="polite">
            <div className="row"><h2 style={{ margin: 0 }}>Hồ sơ của bạn</h2><Badge tone={p.status === "Đã duyệt" ? "ok" : "warn"}>{p.status}</Badge><Badge tone="neutral">Duyệt tự động (mô phỏng)</Badge></div>
            <dl className="meta-grid"><div><dt>Họ tên</dt><dd>{p.name}</dd></div><div><dt>Lĩnh vực</dt><dd>{p.field}</dd></div><div><dt>Khu vực</dt><dd>{p.area}</dd></div><div><dt>Kinh nghiệm</dt><dd>{p.years} năm</dd></div></dl>
            {p.status === "Chờ duyệt" ? <div className="row"><p className="muted" style={{ margin: 0 }}>Hồ sơ đang chờ duyệt, thường mất vài giây trong demo.</p><Button variant="secondary" onClick={() => app.patchLawyerProfile({ status: "Đã duyệt" })}>Làm mới trạng thái</Button></div>
              : <p style={{ margin: 0 }}><Icon name="check_circle" filled size={20} /> Hồ sơ đã xuất hiện trong <Link to="/ho-tro/luat-su">danh sách luật sư</Link>.</p>}
          </div>
        )}

        <PromoInfo />
        {p?.status === "Đã duyệt" && (
          <div className="ui-card stack">
            <h2>Ưu tiên hiển thị</h2>
            <p className="muted" style={{ margin: 0 }}>Hồ sơ được ưu tiên khi người dùng chọn đúng lĩnh vực và khu vực của bạn. Phí {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng, tính thêm. Vị trí này luôn gắn nhãn "Quảng cáo".</p>
            {!p.promo ? (
              <Button icon="campaign" onClick={enablePriority}>Bật ưu tiên hiển thị (mô phỏng)</Button>
            ) : (
              <div className="stat" aria-live="polite">
                <span className="muted small">Đang bật từ {fmtDate(p.promo.since)}. Số lượt hiển thị (mô phỏng)</span>
                <strong>{p.promo.impressions.toLocaleString("vi-VN")}</strong>
                <div className="row" style={{ marginTop: 8 }}>
                  <Button variant="secondary" icon="refresh" onClick={refresh}>Cập nhật số liệu</Button>
                  <Button variant="ghost" onClick={() => app.patchLawyerProfile({ promo: undefined })}>Tắt ưu tiên</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function PromoInfo() {
  return (
    <div className="ui-card stack-sm">
      <h2>Phí dành cho luật sư</h2>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>Đăng ký hồ sơ trong danh sách gợi ý luật sư: {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng.</li>
        <li>Ưu tiên hiển thị khi người dùng chọn đúng lĩnh vực, khu vực: {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng, tính thêm.</li>
      </ul>
      <p className="muted small" style={{ margin: 0 }}>Vị trí quảng cáo luôn gắn nhãn "Quảng cáo" và không làm thay đổi nội dung trả lời của chatbot. Nội dung quảng cáo cần được rà soát theo quy định về hành nghề luật sư.</p>
    </div>
  );
}
