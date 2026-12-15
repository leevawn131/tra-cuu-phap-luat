import { useState } from "react";
import { View } from "react-native";
import Screen from "../../src/components/Screen";
import { Button, Card, Disclaimer, Field, H2, Muted, SampleTag, T } from "../../src/components/ui";
import { color, radius, space } from "../../src/theme";

const PLATE = /^[0-9]{2}[A-Z]{1,2}-?[0-9]{3,5}(\.[0-9]{2})?$/;
export default function Plate() {
  const [plate, setPlate] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ plate: string; has: boolean } | null>(null);
  const submit = () => {
    const p = plate.trim().toUpperCase().replace(/\s/g, "");
    if (!PLATE.test(p)) { setErr("Biển số chưa đúng định dạng. Ví dụ: 30A-12345"); setRes(null); return; }
    setErr(""); setBusy(true); setRes(null);
    setTimeout(() => { setRes({ plate: p, has: Number(p.replace(/\D/g, "").slice(-1)) % 2 === 1 }); setBusy(false); }, 900);
  };
  return (
    <Screen title="Tra cứu phạt nguội">
      <SampleTag />
      <Card style={{ gap: space[3] }}>
        <Field label="Biển số xe" value={plate} onChangeText={setPlate} autoCapitalize="characters" placeholder="30A-12345" error={err || undefined} hint="Quy ước demo: số cuối chẵn thì không có vi phạm, lẻ thì có một vi phạm minh hoạ." />
        <Button title="Tra cứu" icon="search" loading={busy} disabled={!plate.trim()} onPress={submit} />
      </Card>
      {res && (
        <Card style={{ gap: space[2] }}>
          <H2>Biển số {res.plate}</H2>
          {!res.has ? <Muted>Không có vi phạm (kết quả minh hoạ).</Muted> : (
            <View style={{ borderLeftWidth: 4, borderLeftColor: color.warn, backgroundColor: color.warnBg, padding: space[3], borderRadius: radius.sm, gap: 2 }}>
              <T style={{ fontWeight: "700" }}>Vi phạm 1 (minh hoạ)</T><T>Thời gian: [ngày giờ minh hoạ]</T><T>Địa điểm: [địa điểm minh hoạ]</T><T>Hành vi: [hành vi minh hoạ]</T><T>Mức phạt: [chưa có dữ liệu thật]</T>
            </View>
          )}
        </Card>
      )}
      <Disclaimer />
    </Screen>
  );
}
