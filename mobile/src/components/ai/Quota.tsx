import { Text, View } from "react-native";
import { color, font, radius, space } from "../../theme";
import { useApp } from "../../shared/state/context";
import { PLANS } from "../../shared/config/plans";
import Icon from "../Icon";

export default function Quota() {
  const app = useApp();
  const zero = app.questionsLeft === 0;
  return (
    <View accessibilityLiveRegion="polite" style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.pill, backgroundColor: zero ? color.dangerBg : color.emerald50 }}>
      <Icon name="chat_bubble" size={16} tint={zero ? color.danger : color.emerald700} />
      <Text style={{ fontFamily: font.semibold, fontSize: 13, color: zero ? color.danger : color.emerald700 }}>Còn {app.questionsLeft}/{app.limit} câu hôm nay (gói {PLANS[app.plan].name})</Text>
    </View>
  );
}
