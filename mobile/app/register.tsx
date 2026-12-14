import { useState } from "react";
import { Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import { Button, Card, Chip, Field, Row, T } from "../src/components/ui";
import { EMAIL_RE, registerAccount } from "../src/lib-auth";
import { AuthError, DEMO, register as apiRegister } from "../src/api/auth";
import { REFERRAL_BONUS_DAYS, TRIAL_DAYS } from "../src/shared/config/plans";
import { useApp } from "../src/shared/state/context";
import type { Role } from "../src/shared/state/context";
import { color, font, space, TAP } from "../src/theme";

export default function Register() {
  const app = useApp();
  const router = useRouter();
  const p = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState<Role>(p.role === "lawyer" ? "lawyer" : "user");
  const [f, setF] = useState({ name: "", email: "", pw: "", ref: "" });
  const [trial, setTrial] = useState(true);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [terms, setTerms] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const errs = { name: !f.name.trim() ? "Hãy nhập họ tên" : "", email: !EMAIL_RE.test(f.email) ? "Email chưa đúng định dạng" : "", pw: f.pw.length < 8 ? "Mật khẩu cần ít nhất 8 ký tự" : "", terms: !terms ? "Bạn cần đồng ý Điều khoản sử dụng và Chính sách bảo mật" : "" };
  const submit = async () => {
    setTouched(true);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true);
    if (!DEMO) {
      try {
        const u = await apiRegister(f.name.trim(), f.email, f.pw, role, aiConsent);
        app.login({ name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified, aiConsent: u.aiConsent }, { plan: u.plan, planExpires: u.planExpires, trialUsed: u.trialUsed });
      } catch (e) {
        setErr(e instanceof AuthError ? e.message : "Không kết nối được máy chủ.");
        setBusy(false);
        return;
      }
    } else app.login(await registerAccount(f.name.trim(), f.email, f.pw, role));
    if (role === "user" && trial) app.startTrial(f.ref.trim().length >= 4 ? REFERRAL_BONUS_DAYS : 0);
    router.replace(role === "lawyer" ? "/lawyers/portal" : "/account");
  };
  return (
    <Screen title="Đăng ký">
      <Card style={{ gap: space[3] }}>
        <T style={{ fontWeight: "600" }}>Bạn đăng ký với vai trò</T>
        <Row><Chip label="Người dùng" active={role === "user"} onPress={() => setRole("user")} /><Chip label="Luật sư" active={role === "lawyer"} onPress={() => setRole("lawyer")} /></Row>
        <Field label="Họ tên" autoComplete="name" value={f.name} onChangeText={(v) => set("name", v)} error={touched ? errs.name : undefined} />
        <Field label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={f.email} onChangeText={(v) => set("email", v)} error={touched ? errs.email : undefined} />
        <Field label="Mật khẩu (ít nhất 8 ký tự)" secureTextEntry value={f.pw} onChangeText={(v) => set("pw", v)} error={touched ? errs.pw : undefined} />
        {role === "user" && (
          <>
            <Field label="Mã giới thiệu (không bắt buộc)" value={f.ref} onChangeText={(v) => set("ref", v)} hint={`Có mã giới thiệu: được thêm ${REFERRAL_BONUS_DAYS} ngày Premium (mô phỏng).`} />
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
              <Text style={{ flex: 1, fontFamily: font.medium, color: color.ink }}>Dùng thử Premium {TRIAL_DAYS} ngày (không tự thu phí)</Text>
              <Switch accessibilityLabel="Dùng thử Premium" value={trial} onValueChange={setTrial} trackColor={{ true: color.emerald }} />
            </View>
          </>
        )}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
          <Text style={{ flex: 1, fontFamily: font.medium, color: color.ink }}>Tôi đồng ý Điều khoản sử dụng và Chính sách bảo mật (bắt buộc)</Text>
          <Switch accessibilityLabel="Đồng ý điều khoản" value={terms} onValueChange={setTerms} trackColor={{ true: color.emerald }} />
        </View>
        {touched && !!errs.terms && <T style={{ color: color.danger }}>{errs.terms}</T>}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: TAP }}>
          <Text style={{ flex: 1, fontFamily: font.medium, color: color.ink }}>Cho phép gửi nội dung hợp đồng tới nhà cung cấp AI (Groq) để xử lý</Text>
          <Switch accessibilityLabel="Đồng ý xử lý bằng AI" value={aiConsent} onValueChange={setAiConsent} trackColor={{ true: color.emerald }} />
        </View>
        {!!err && <T style={{ color: color.danger }}>{err}</T>}
        <Button title="Tạo tài khoản" size="lg" loading={busy} onPress={() => void submit()} />
        <Button title="Đã có tài khoản? Đăng nhập" variant="ghost" onPress={() => router.replace("/login")} />
      </Card>
    </Screen>
  );
}
