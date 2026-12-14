import { useState } from "react";
import { useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import { Button, Card, Field, Muted, T } from "../src/components/ui";
import { loginAccount, presetPlan } from "../src/lib-auth";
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
  const pErr = pw.length < 6 ? "Mật khẩu cần ít nhất 6 ký tự" : "";
  const submit = async () => {
    setTouched(true); setErr("");
    if (eErr || pErr) return;
    setBusy(true);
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
        <Muted style={{ textAlign: "center" }}>hoặc (mô phỏng, chưa kết nối thật)</Muted>
        <Button title="Tiếp tục với Google" icon="account_circle" variant="secondary" onPress={social} />
        <Button title="Tiếp tục với Facebook" icon="account_circle" variant="secondary" onPress={social} />
        <Button title="Chưa có tài khoản? Đăng ký" variant="ghost" onPress={() => router.replace("/register")} />
      </Card>
    </Screen>
  );
}
