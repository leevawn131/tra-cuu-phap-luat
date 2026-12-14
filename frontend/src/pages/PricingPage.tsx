import { useState } from "react";
import PageHead from "../components/common/PageHead";
import PlanCard from "../components/common/PlanCard";
import Disclaimer from "../components/common/Disclaimer";
import Icon from "../components/ui/Icon";
import Button from "../components/ui/Button";
import { BUSINESS_VOLUME_DISCOUNT, LAWYER_FEES, PLANS, REFERRAL_BONUS_DAYS, TRIAL_DAYS, YEAR_PAID_MONTHS, formatVnd } from "../config/plans";
import { useApp } from "../state/context";
import type { Term } from "../state/context";

export default function PricingPage() {
  const app = useApp();
  const [term, setTerm] = useState<Term>("month");
  const perMonth = (id: "premium" | "business") => Math.round(PLANS[id].priceYear / 12);
  const pct = (id: "premium" | "business") => Math.round((1 - PLANS[id].priceYear / 12 / PLANS[id].priceMonth) * 100);
  return (
    <main>
      <PageHead title="Bảng giá" desc="Bắt đầu miễn phí, nâng cấp khi bạn cần quản lý hợp đồng và hỏi đáp nhiều hơn." crumbs={[{ label: "Bảng giá" }]} />
      <div className="container page-body stack">
        <div className="row" style={{ justifyContent: "center" }}>
          <div className="switch" role="group" aria-label="Kỳ hạn">
            <button type="button" aria-pressed={term === "month"} onClick={() => setTerm("month")}>Theo tháng</button>
            <button type="button" aria-pressed={term === "year"} onClick={() => setTerm("year")}>12 tháng</button>
          </div>
          {term === "year" && <span className="plan-save"><Icon name="savings" size={18} /> Tiết kiệm khoảng {pct("premium")}% (Premium) và {pct("business")}% (Doanh nghiệp)</span>}
        </div>
        <div className="plans">
          <PlanCard id="free" term={term} current={app.plan === "free"} />
          <PlanCard id="premium" term={term} current={app.plan === "premium"} highlight />
          <PlanCard id="business" term={term} current={app.plan === "business"} />
        </div>
        <div className="ui-card stack-sm">
          <h2>Ưu đãi và chính sách</h2>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Gói Free không giới hạn thời gian, không cần nhập thông tin thanh toán.</li>
            <li>Dùng thử Premium {TRIAL_DAYS} ngày. Hết hạn tự về gói Free, không tự thu phí.</li>
            <li>Gói năm chỉ trả bằng {YEAR_PAID_MONTHS} tháng nhưng dùng 12 tháng: Premium {formatVnd(PLANS.premium.priceYear)} (khoảng {formatVnd(perMonth("premium"))} mỗi tháng), Doanh nghiệp {formatVnd(PLANS.business.priceYear)} (khoảng {formatVnd(perMonth("business"))} mỗi tháng).</li>
            <li>Giới thiệu bạn bè: cả hai bên được tặng thêm {REFERRAL_BONUS_DAYS} ngày dùng Premium.</li>
            <li>Gói Doanh nghiệp có giá ưu đãi theo số lượng tài khoản (ví dụ từ {BUSINESS_VOLUME_DISCOUNT.minAccounts} tài khoản giảm một mức) {BUSINESS_VOLUME_DISCOUNT.provisional && <strong>(dự kiến)</strong>}.</li>
            <li>Phí tư vấn luật sư tính riêng theo từng vụ việc, không nằm trong các gói.</li>
            <li>Luật sư, công ty luật: đăng ký hồ sơ {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng, ưu tiên hiển thị thêm {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng.</li>
          </ul>
          <p className="muted small" style={{ margin: 0 }}>Thanh toán trong bản demo là màn hình mô phỏng, không thu tiền thật. Web thanh toán qua VNPAY, ứng dụng di động thanh toán qua cửa hàng ứng dụng.</p>
        </div>
        {!app.trialUsed && app.plan === "free" && (
          <div className="ui-card row" style={{ justifyContent: "space-between" }}>
            <div><strong>Muốn thử trước?</strong><p className="muted" style={{ margin: 0 }}>Dùng thử Premium {TRIAL_DAYS} ngày, không cần thẻ.</p></div>
            <Button icon="workspace_premium" onClick={() => app.startTrial()}>Dùng thử Premium</Button>
          </div>
        )}
        <Disclaimer />
      </div>
    </main>
  );
}
