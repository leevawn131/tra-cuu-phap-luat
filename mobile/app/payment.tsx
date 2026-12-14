import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import { Button, Card, Chip, Empty, H2, Muted, Row, Small, T } from "../src/components/ui";
import { PLANS, formatVnd } from "../src/shared/config/plans";
import type { PlanId } from "../src/shared/config/plans";
import { addDays, fmtDate, todayISO } from "../src/shared/lib/format";
import { useApp } from "../src/shared/state/context";
import { space } from "../src/theme";

const methods = ["Google Play hoặc App Store (mô phỏng)", "Thẻ ATM nội địa (mô phỏng)", "Quét mã QR (mô phỏng)"];

export default function Payment() {
  const app = useApp();
  const router = useRouter();
  const p = useLocalSearchParams<{ plan?: string; term?: string }>();
  const [method, setMethod] = useState(methods[0]);
  const [state, setState] = useState<"form" | "paying" | "done">("form");
  if (p.plan !== "premium" && p.plan !== "business") return <Screen title="Thanh toán"><Empty icon="payments" title="Chưa chọn gói" action={<Button title="Xem bảng giá" onPress={() => router.replace("/pricing")} />} /></Screen>;
  const plan = PLANS[p.plan as PlanId];
  const term = p.term === "year" ? "year" : "month";
  const price = term === "year" ? plan.priceYear : plan.priceMonth;
  const expires = addDays(todayISO(), term === "year" ? 365 : 30);
  if (!app.user) return <Screen title="Thanh toán"><Empty icon="account_circle" title="Đăng nhập để thanh toán" desc="Bạn cần đăng nhập hoặc tạo tài khoản trước khi nâng cấp gói." action={<Button title="Đăng nhập" onPress={() => router.push("/login")} />} /></Screen>;
  const pay = () => { setState("paying"); setTimeout(() => { app.subscribe(plan.id, term); setState("done"); }, 1600); };
  return (
    <Screen title="Thanh toán">
      <Card style={{ gap: space[1] }}><H2>Đơn hàng</H2><T>Gói {plan.name} | {term === "year" ? "12 tháng" : "1 tháng"}</T><Small>Hạn dùng đến {fmtDate(expires)}</Small><T style={{ fontWeight: "700", fontSize: 20 }}>{formatVnd(price)}</T></Card>
      {state === "done" ? (
        <Card style={{ gap: space[3] }}><H2>Thanh toán thành công (mô phỏng)</H2><Muted>Tài khoản đã chuyển sang gói {plan.name}, hạn dùng đến {fmtDate(expires)}.</Muted><Button title="Xem tài khoản" onPress={() => router.replace("/account")} /></Card>
      ) : (
        <Card style={{ gap: space[3] }}>
          <Muted>Đây là màn hình thanh toán mô phỏng. Không thu tiền thật và không nhập thông tin thẻ.</Muted>
          <T style={{ fontWeight: "600" }}>Phương thức thanh toán</T>
          <View style={{ gap: space[2] }}>{methods.map((m) => <Chip key={m} label={m} active={method === m} onPress={() => setMethod(m)} />)}</View>
          <Button title={`Thanh toán ${formatVnd(price)} (mô phỏng)`} size="lg" icon="payments" loading={state === "paying"} onPress={pay} />
        </Card>
      )}
      <Row><Small>Trên điện thoại, việc thanh toán thật sẽ đi qua cửa hàng ứng dụng.</Small></Row>
    </Screen>
  );
}
