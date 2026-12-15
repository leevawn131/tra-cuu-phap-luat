import { useState } from "react";
import Screen from "../../src/components/Screen";
import { Button, Card, Chip, Disclaimer, H2, Muted, Row, SampleTag, T } from "../../src/components/ui";
import { vehicleTypes, violations } from "../../src/shared/data/utilities";
import { space } from "../../src/theme";

export default function Fine() {
  const [vehicle, setVehicle] = useState("");
  const [act, setAct] = useState("");
  const [shown, setShown] = useState(false);
  return (
    <Screen title="Tính mức phạt giao thông">
      <SampleTag />
      <Muted>Kết quả trong bản demo là dữ liệu minh hoạ, chưa phải mức phạt thật.</Muted>
      <Card style={{ gap: space[3] }}>
        <T style={{ fontWeight: "600" }}>Loại phương tiện</T>
        <Row>{vehicleTypes.map((v) => <Chip key={v} label={v} active={vehicle === v} onPress={() => { setVehicle(v); setShown(false); }} />)}</Row>
        <T style={{ fontWeight: "600" }}>Hành vi vi phạm</T>
        <Row>{violations.map((v) => <Chip key={v} label={v} active={act === v} onPress={() => { setAct(v); setShown(false); }} />)}</Row>
        <Button title="Xem thông tin" icon="calculate" disabled={!vehicle || !act} onPress={() => setShown(true)} />
      </Card>
      {shown && <Card style={{ gap: space[2] }}><H2>Kết quả minh hoạ</H2><T>Phương tiện: {vehicle}</T><T>Hành vi: {act}</T><Muted>Mức phạt: [chưa có dữ liệu thật, cần đối chiếu nghị định xử phạt hiện hành]. Hình thức xử phạt bổ sung: [dữ liệu minh hoạ].</Muted></Card>}
      <Disclaimer />
    </Screen>
  );
}
