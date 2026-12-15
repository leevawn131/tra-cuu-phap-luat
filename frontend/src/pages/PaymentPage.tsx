import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import { PLANS, formatVnd } from "../config/plans";
import type { PlanId } from "../config/plans";
import { useQueryParam } from "../hooks/useQueryParam";
import { addDays, fmtDate, todayISO } from "../lib/format";
import { useApp } from "../state/context";
import type { Term } from "../state/context";

const methods = ["Thẻ ATM nội địa", "Quét mã QR", "Thẻ quốc tế"];

export default function PaymentPage() {
  const app = useApp();
  const [planParam] = useQueryParam("plan");
  const [termParam] = useQueryParam("term");
  const [method, setMethod] = useState(methods[0]);
  const [state, setState] = useState<"form" | "paying" | "done" | "fail">("form");

  if (planParam !== "premium" && planParam !== "business") return <Navigate to="/bang-gia" replace />;
  const plan = PLANS[planParam as PlanId];
  const term: Term = termParam === "year" ? "year" : "month";
  const price = term === "year" ? plan.priceYear : plan.priceMonth;
  const expires = addDays(todayISO(), term === "year" ? 365 : 30);

  if (!app.user) {
    return <main className="container page-body"><EmptyState icon="account_circle" title="Đăng nhập để thanh toán" description="Bạn cần đăng nhập hoặc tạo tài khoản trước khi nâng cấp gói." action={<Link className="ui-btn ui-btn--primary" to={`/dang-nhap?next=${encodeURIComponent(`/thanh-toan?plan=${planParam}&term=${term}`)}`}>Đăng nhập</Link>} /></main>;
  }

  const pay = () => {
    setState("paying");
    setTimeout(() => { app.subscribe(plan.id, term); setState("done"); }, 1600);
  };

  return (
    <main>
      <PageHead title="Thanh toán" crumbs={[{ label: "Bảng giá", to: "/bang-gia" }, { label: "Thanh toán" }]} />
      <div className="container page-body split">
        {state === "done" ? (
          <div className="ui-card stack" role="status">
            <h2><Icon name="check_circle" filled /> Thanh toán thành công (mô phỏng)</h2>
            <p style={{ margin: 0 }}>Tài khoản của bạn đã chuyển sang gói <strong>{plan.name}</strong>, hạn dùng đến <strong>{fmtDate(expires)}</strong>.</p>
            <div className="row"><Link className="ui-btn ui-btn--primary" to="/tai-khoan">Xem tài khoản</Link><Link className="ui-btn ui-btn--secondary" to="/hop-dong-cua-toi">Đến Hợp đồng của tôi</Link></div>
          </div>
        ) : (
          <div className="ui-card stack">
            <div className="notice" role="note"><Icon name="info" /> Đây là màn hình thanh toán mô phỏng kiểu VNPAY. Không thu tiền thật và không nhập thông tin thẻ.</div>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend><strong>Phương thức thanh toán</strong></legend>
              <div className="stack-sm" style={{ marginTop: 8 }}>
                {methods.map((m) => <label key={m} className="role-pick" style={{ display: "block" }}><span style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44, padding: "0 12px", border: "1px solid var(--c-line)", borderRadius: 12 }}><input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} /> {m}</span></label>)}
              </div>
            </fieldset>
            {state === "fail" && <p role="alert" style={{ color: "var(--c-danger)" }}>Thanh toán không thành công. Hãy thử lại.</p>}
            <Button size="lg" icon="payments" loading={state === "paying"} onClick={pay}>Thanh toán {formatVnd(price)} (mô phỏng)</Button>
          </div>
        )}
        <aside className="aside"><div className="ui-card stack-sm">
          <h2>Đơn hàng</h2>
          <dl className="meta-grid"><div><dt>Gói</dt><dd>{plan.name}</dd></div><div><dt>Kỳ hạn</dt><dd>{term === "year" ? "12 tháng" : "1 tháng"}</dd></div><div><dt>Hạn dùng đến</dt><dd>{fmtDate(expires)}</dd></div><div><dt>Thành tiền</dt><dd>{formatVnd(price)}</dd></div></dl>
        </div></aside>
      </div>
    </main>
  );
}
