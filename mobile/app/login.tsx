import { useState } from "react";
import { useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import { Button, Card, Field, Muted, T } from "../src/components/ui";
import { loginAccount, presetPlan } from "../src/lib-auth";
import { AuthError, DEMO, login as apiLogin } from "../src/api/auth";
import { useApp } from "../src/shared/state/context";
import { color, space } from "../src/theme";

export default function Login() {
  const app = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [touched, setTouched] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const eErr = !email.trim() ? "Hãy nhập email hoặc tên đăng nhập" : "";
  const pErr = !pw ? "Hãy nhập mật khẩu" : "";
  const submit = async () => {
    setTouched(true); setErr("");
    if (eErr || pErr) return;
    setBusy(true);
    if (!DEMO) {
      try {
        const u = await apiLogin(email.trim(), pw);
        app.login({ name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified, aiConsent: u.aiConsent }, { plan: u.plan, planExpires: u.planExpires, trialUsed: u.trialUsed });
        router.replace("/account");
      } catch (e) {
        setErr(e instanceof AuthError ? e.message : "Không kết nối được máy chủ.");
      } finally {
        setBusy(false);
      }
      return;
    }
    const r = await loginAccount(email.trim(), pw);
    setBusy(false);
    if (r.user) { app.login(r.user, presetPlan(email.trim()) ?? undefined); router.replace("/account"); } else setErr(r.error ?? "Không đăng nhập được.");
  };
  const social = () => { app.login({ name: "Người dùng mạng xã hội (minh hoạ)", email: "social@demo.vn", role: "user" }); router.replace("/account"); };
  return (
    <Screen title="Đăng nhập">
      <Card style={{ gap: space[3] }}>
        <Field label="Email hoặc tên đăng nhập" autoCapitalize="none" autoComplete="email" value={email} onChangeText={setEmail} error={touched ? eErr : undefined} />
        <Field label="Mật khẩu" secureTextEntry autoComplete="password" value={pw} onChangeText={setPw} error={touched ? pErr : undefined} />
        {!!err && <T style={{ color: color.danger }}>{err}</T>}
        <Button title="Đăng nhập" size="lg" loading={busy} onPress={() => void submit()} />
        <Button title="Quên mật khẩu?" variant="ghost" onPress={() => router.push("/forgot-password")} />
        {DEMO && <Muted style={{ textAlign: "center" }}>Chế độ demo: đăng nhập mô phỏng, dữ liệu mẫu.</Muted>}
        {DEMO && <Button title="Đăng nhập mạng xã hội (mô phỏng)" icon="account_circle" variant="secondary" onPress={social} />}
        <Button title="Chưa có tài khoản? Đăng ký" variant="ghost" onPress={() => router.replace("/register")} />
      </Card>
    </Screen>
  );
}
