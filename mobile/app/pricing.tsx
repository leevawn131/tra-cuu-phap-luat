import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import PlanCard from "../src/components/PlanCard";
import { Button, Card, Disclaimer, H2, Muted } from "../src/components/ui";
import { color, font, radius, space, TAP } from "../src/theme";
import { BUSINESS_VOLUME_DISCOUNT, LAWYER_FEES, PLANS, REFERRAL_BONUS_DAYS, TRIAL_DAYS, YEAR_PAID_MONTHS, formatVnd } from "../src/shared/config/plans";
import { useApp } from "../src/shared/state/context";
import type { Term } from "../src/shared/state/context";

export default function Pricing() {
  const app = useApp();
  const router = useRouter();
  const [term, setTerm] = useState<Term>("month");
  const per = (id: "premium" | "business") => Math.round(PLANS[id].priceYear / 12);
  return (
    <Screen title="Bảng giá">
      <View style={{ flexDirection: "row", backgroundColor: color.surface2, borderRadius: radius.pill, padding: 4, alignSelf: "center" }}>
        {(["month", "year"] as const).map((t) => (
          <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: term === t }} onPress={() => setTerm(t)}
            style={{ minHeight: 40, minWidth: 120, alignItems: "center", justifyContent: "center", borderRadius: radius.pill, backgroundColor: term === t ? color.navy : "transparent" }}>
            <Text style={{ fontFamily: font.semibold, color: term === t ? color.white : color.muted }}>{t === "month" ? "Theo tháng" : "12 tháng"}</Text>
          </Pressable>
        ))}
      </View>
      <PlanCard id="free" term={term} current={app.plan === "free"} />
      <PlanCard id="premium" term={term} current={app.plan === "premium"} highlight />
      <PlanCard id="business" term={term} current={app.plan === "business"} />
      <Card style={{ gap: space[2] }}>
        <H2>Ưu đãi và chính sách</H2>
        <Muted>• Free không giới hạn thời gian, không cần nhập thông tin thanh toán.</Muted>
        <Muted>• Dùng thử Premium {TRIAL_DAYS} ngày, hết hạn tự về Free, không tự thu phí.</Muted>
        <Muted>• Gói năm chỉ trả bằng {YEAR_PAID_MONTHS} tháng nhưng dùng 12 tháng: Premium {formatVnd(PLANS.premium.priceYear)} (khoảng {formatVnd(per("premium"))} mỗi tháng), Doanh nghiệp {formatVnd(PLANS.business.priceYear)} (khoảng {formatVnd(per("business"))} mỗi tháng).</Muted>
        <Muted>• Giới thiệu bạn bè: cả hai bên được tặng thêm {REFERRAL_BONUS_DAYS} ngày Premium.</Muted>
        <Muted>• Doanh nghiệp: ưu đãi theo số lượng tài khoản, ví dụ từ {BUSINESS_VOLUME_DISCOUNT.minAccounts} tài khoản giảm một mức {BUSINESS_VOLUME_DISCOUNT.provisional ? "(dự kiến)" : ""}.</Muted>
        <Muted>• Phí tư vấn luật sư tính riêng theo từng vụ việc.</Muted>
        <Muted>• Luật sư: đăng ký hồ sơ {formatVnd(LAWYER_FEES.registrationPerMonth)} mỗi tháng, ưu tiên hiển thị thêm {formatVnd(LAWYER_FEES.priorityPerMonth)} mỗi tháng.</Muted>
        <Muted>Trên điện thoại, thanh toán qua cửa hàng ứng dụng (Google Play, App Store). Trong bản demo là màn hình mô phỏng, không thu tiền thật.</Muted>
      </Card>
      {!app.trialUsed && app.plan === "free" && <Button title={`Dùng thử Premium ${TRIAL_DAYS} ngày`} icon="workspace_premium" onPress={() => { app.startTrial(); router.push("/account"); }} style={{ minHeight: TAP }} />}
      <Disclaimer />
    </Screen>
  );
}
