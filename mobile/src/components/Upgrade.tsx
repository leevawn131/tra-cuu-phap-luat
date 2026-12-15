import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, H3, Muted } from "./ui";
import Icon from "./Icon";
import { color, radius, space } from "../theme";
import { TRIAL_DAYS } from "../shared/config/plans";
import { useApp } from "../shared/state/context";

export default function Upgrade({ title, desc }: { title: string; desc: string }) {
  const app = useApp();
  const router = useRouter();
  return (
    <View accessibilityRole="summary" style={{ backgroundColor: color.warnBg, borderWidth: 1, borderColor: color.warnBorder, borderRadius: radius.lg, padding: space[4], gap: space[3] }}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color.white, alignItems: "center", justifyContent: "center" }}><Icon name="lock" size={26} tint={color.warn} /></View>
      <H3>{title}</H3>
      <Muted style={{ color: color.ink }}>{desc}</Muted>
      <Button title="Xem bảng giá" onPress={() => router.push("/pricing")} />
      {!app.trialUsed && <Button title={`Dùng thử Premium ${TRIAL_DAYS} ngày`} variant="secondary" onPress={() => app.startTrial()} />}
    </View>
  );
}
