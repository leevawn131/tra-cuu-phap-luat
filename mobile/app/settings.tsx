import { useEffect, useState } from "react";
import { Alert, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import Icon from "../src/components/Icon";
import { Button, Card, Empty, Field, H2, Muted } from "../src/components/ui";
import { AuthError, DEMO, changePassword, deleteAccount, me, setConsent, updateProfile } from "../src/api/auth";
import { useApp } from "../src/shared/state/context";
import { color, font, radius, space, TAP } from "../src/theme";

type Form = { username: string; name: string; birth: string; phone: string };

/** Ngày sinh nhập dạng dd/mm/yyyy (quen thuộc với người Việt), gửi máy chủ dạng yyyy-mm-dd. */
const toIso = (s: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
};
const fromIso = (s?: string | null) => (s ? s.split("-").reverse().join("/") : "");
const errText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

function Msg({ ok, text }: { ok?: boolean; text: string }) {
  if (!text) return null;
  return (
    <View accessibilityRole={ok ? undefined : "alert"} style={{ flexDirection: "row", gap: space[2], padding: space[3], borderRadius: radius.md, backgroundColor: ok ? color.okBg : color.dangerBg }}>
      <Icon name={ok ? "check_circle" : "error"} tint={ok ? color.ok : color.danger} />
      <Text style={{ flex: 1, fontFamily: font.regular, color: ok ? color.ok : color.danger }}>{text}</Text>
    </View>
  );
}

export default function Settings() {
  const app = useApp();
  const router = useRouter();
  const [f, setF] = useState<Form | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [busy, setBusy] = useState("");
  const [profileMsg, setProfileMsg] = useState({ ok: false, text: "" });
  const [pw, setPw] = useState({ cur: "", next: "" });
  const [pwMsg, setPwMsg] = useState({ ok: false, text: "" });
  const [touched, setTouched] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");

  useEffect(() => {
    if (DEMO || !app.user) return;
    let live = true;
    me().then((u) => { if (live) setF({ username: u.username ?? "", name: u.name, birth: fromIso(u.birthDate), phone: u.phone ?? "" }); })
      .catch(() => { if (live) setLoadErr("Không tải được thông tin tài khoản. Hãy kiểm tra kết nối rồi thử lại."); });
    return () => { live = false; };
  }, [app.user]);

  if (!app.user) {
    return <Screen title="Cài đặt và quyền riêng tư"><Empty icon="account_circle" title="Bạn chưa đăng nhập" desc="Đăng nhập để thay đổi thông tin tài khoản." action={<Button title="Đăng nhập" onPress={() => router.push("/login")} />} /></Screen>;
  }

  const uErr = f && f.username && !/^[a-zA-Z0-9_.]{3,40}$/.test(f.username) ? "Từ 3 đến 40 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới" : "";
  const nErr = f && !f.name.trim() ? "Hãy nhập họ và tên" : "";
  const bErr = f && f.birth.trim() && !toIso(f.birth) ? "Nhập theo dạng ngày/tháng/năm, ví dụ 01/05/2000" : "";
  const pErr = f && f.phone && !/^\+?\d{9,15}$/.test(f.phone.replace(/\s/g, "")) ? "Số điện thoại gồm 9 đến 15 chữ số" : "";

  const saveProfile = async () => {
    if (!f) return;
    setTouched(true); setProfileMsg({ ok: false, text: "" });
    if (uErr || nErr || bErr || pErr) return;
    setBusy("profile");
    try {
      const u = await updateProfile({ name: f.name.trim(), ...(f.username ? { username: f.username } : {}), birthDate: f.birth.trim() ? toIso(f.birth) ?? "" : "", phone: f.phone.replace(/\s/g, "") });
      app.applyServerUser(u);
      setProfileMsg({ ok: true, text: "Đã lưu thông tin." });
    } catch (e) {
      setProfileMsg({ ok: false, text: errText(e, "Chưa lưu được, hãy thử lại.") });
    } finally { setBusy(""); }
  };

  const savePassword = async () => {
    setPwMsg({ ok: false, text: "" });
    if (pw.next.length < 8) { setPwMsg({ ok: false, text: "Mật khẩu mới cần ít nhất 8 ký tự." }); return; }
    setBusy("pw");
    try {
      await changePassword(pw.cur, pw.next);
      setPw({ cur: "", next: "" });
      setPwMsg({ ok: true, text: "Đã đổi mật khẩu. Các phiên đăng nhập khác đã bị đăng xuất." });
    } catch (e) {
      setPwMsg({ ok: false, text: errText(e, "Chưa đổi được mật khẩu.") });
    } finally { setBusy(""); }
  };

  const toggleConsent = async (v: boolean) => {
    setBusy("consent");
    try { app.applyServerUser(await setConsent(v)); } catch (e) { Alert.alert("Chưa lưu được", errText(e, "Hãy thử lại.")); } finally { setBusy(""); }
  };

  const doDelete = async (password: string) => {
    if (!password) return;
    setBusy("del");
    try { await deleteAccount(password); app.logout(); router.replace("/"); }
    catch (e) { Alert.alert("Chưa xoá được", e instanceof AuthError ? e.message : "Hãy thử lại."); }
    finally { setBusy(""); }
  };

  return (
    <Screen title="Cài đặt và quyền riêng tư">
      {DEMO ? (
        <Card><Muted>Chế độ dữ liệu mẫu không kết nối máy chủ nên chưa đổi được thông tin tài khoản.</Muted></Card>
      ) : (
        <>
          <Card style={{ gap: space[3] }}>
            <H2>Thông tin cá nhân</H2>
            {loadErr ? <Msg text={loadErr} /> : !f ? <Muted>Đang tải thông tin...</Muted> : (
              <>
                <Field label="Tên đăng nhập" autoCapitalize="none" autoCorrect={false} value={f.username} onChangeText={(v) => setF({ ...f, username: v })} error={touched ? uErr : undefined} />
                <Field label="Họ và tên" autoComplete="name" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} error={touched ? nErr : undefined} />
                <Field label="Ngày sinh" placeholder="ngày/tháng/năm, ví dụ 01/05/2000" keyboardType="numbers-and-punctuation" value={f.birth} onChangeText={(v) => setF({ ...f, birth: v })} error={touched ? bErr : undefined} />
                <Field label="Số điện thoại" keyboardType="phone-pad" autoComplete="tel" value={f.phone} onChangeText={(v) => setF({ ...f, phone: v })} error={touched ? pErr : undefined} />
                <Muted>Email đăng nhập: {app.user.email}. Bạn có thể đăng nhập bằng email hoặc tên đăng nhập.</Muted>
                <Button title="Lưu thay đổi" loading={busy === "profile"} onPress={() => void saveProfile()} />
                <Msg ok={profileMsg.ok} text={profileMsg.text} />
              </>
            )}
          </Card>

          <Card style={{ gap: space[3] }}>
            <H2>Đổi mật khẩu</H2>
            <Field label="Mật khẩu hiện tại" secureTextEntry autoComplete="current-password" value={pw.cur} onChangeText={(v) => setPw({ ...pw, cur: v })} />
            <Field label="Mật khẩu mới (ít nhất 8 ký tự)" secureTextEntry autoComplete="new-password" value={pw.next} onChangeText={(v) => setPw({ ...pw, next: v })} />
            <Button title="Đổi mật khẩu" variant="secondary" loading={busy === "pw"} disabled={!pw.cur || !pw.next} onPress={() => void savePassword()} />
            <Msg ok={pwMsg.ok} text={pwMsg.text} />
          </Card>

          <Card style={{ gap: space[2] }}>
            <H2>Quyền riêng tư</H2>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: TAP }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.semibold, color: color.ink }}>Cho phép xử lý hợp đồng bằng AI</Text>
                <Muted>Cần bật để tải ảnh, tệp hợp đồng và trích xuất thông tin.</Muted>
              </View>
              <Switch accessibilityLabel="Cho phép xử lý hợp đồng bằng AI" value={!!app.user.aiConsent} disabled={busy === "consent"} onValueChange={(v) => void toggleConsent(v)} trackColor={{ true: color.emerald }} />
            </View>
            <Muted>Nội dung hợp đồng, ngày sinh và số điện thoại chỉ dùng để cung cấp các tính năng bạn yêu cầu, không chia sẻ cho bên thứ ba.</Muted>
            <Button title="Chính sách bảo mật" variant="ghost" icon="lock" onPress={() => router.push("/about")} />
          </Card>

          <Card style={{ gap: space[2] }}>
            <H2>Xoá tài khoản</H2>
            <Muted>Xoá vĩnh viễn tài khoản và toàn bộ dữ liệu, không khôi phục được.</Muted>
            {delOpen ? (
              <>
                <Field label="Nhập mật khẩu để xác nhận" secureTextEntry value={delPw} onChangeText={setDelPw} />
                <Button title="Xoá vĩnh viễn" variant="danger" icon="delete_forever" loading={busy === "del"} disabled={!delPw} onPress={() => void doDelete(delPw)} />
                <Button title="Huỷ" variant="ghost" onPress={() => { setDelOpen(false); setDelPw(""); }} />
              </>
            ) : <Button title="Xoá tài khoản" variant="danger" icon="delete_forever" onPress={() => setDelOpen(true)} />}
          </Card>
        </>
      )}
    </Screen>
  );
}
