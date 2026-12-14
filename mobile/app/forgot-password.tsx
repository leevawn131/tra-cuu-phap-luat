import { useState } from "react";
import Screen from "../src/components/Screen";
import { Button, Card, Field, Muted, T } from "../src/components/ui";
import { AuthError, DEMO, forgotPassword } from "../src/api/auth";
import { color, space } from "../src/theme";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"form" | "sending" | "sent">("form");
  const [err, setErr] = useState("");
  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr("Email chưa đúng định dạng"); return; }
    setErr(""); setState("sending");
    try { await forgotPassword(email); setState("sent"); } catch (e) { setErr(e instanceof AuthError ? e.message : "Không gửi được."); setState("form"); }
  };
  return (
    <Screen title="Quên mật khẩu">
      <Card style={{ gap: space[3] }}>
        {DEMO ? <Muted>Chế độ demo không có máy chủ nên chưa đặt lại mật khẩu được.</Muted>
          : state === "sent" ? <Muted>Nếu email đã đăng ký, chúng tôi đã gửi đường dẫn đặt lại mật khẩu (hiệu lực 1 giờ). Mở email để tiếp tục.</Muted>
          : (
            <>
              <Field label="Email đã đăng ký" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
              {!!err && <T style={{ color: color.danger }}>{err}</T>}
              <Button title="Gửi đường dẫn đặt lại" loading={state === "sending"} onPress={() => void submit()} />
            </>
          )}
      </Card>
    </Screen>
  );
}
