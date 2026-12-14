import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Screen from "../../src/components/Screen";
import Chat from "../../src/components/ai/Chat";
import SummaryTab from "../../src/components/ai/Summary";
import Reader from "../../src/components/ai/Reader";
import Icon from "../../src/components/Icon";
import { color, font, space, TAP } from "../../src/theme";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";

type Tab = "chat" | "summary" | "reader";

export default function Ai() {
  const app = useApp();
  const p = useLocalSearchParams<{ q?: string; tab?: string; contract?: string; clause?: string }>();
  const [tab, setTab] = useState<Tab>(p.tab === "summary" || p.tab === "reader" ? p.tab : "chat");
  const tabs: { id: Tab; label: string; icon: string; lock?: boolean }[] = [
    { id: "chat", label: "Hỏi đáp", icon: "chat" },
    { id: "summary", label: "Tóm tắt", icon: "summarize" },
    { id: "reader", label: "Đọc hợp đồng", icon: "text_select_start", lock: !canUse(app.plan, "highlightAsk") },
  ];
  return (
    <Screen back={false} title="AI pháp luật" scroll={tab !== "chat"}>
      <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: color.line }} accessibilityRole="tablist">
        {tabs.map((t) => (
          <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }} onPress={() => setTab(t.id)}
            style={{ flex: 1, minHeight: TAP, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[1], borderBottomWidth: 3, borderBottomColor: tab === t.id ? color.emerald : "transparent" }}>
            <Icon name={t.icon} size={18} tint={tab === t.id ? color.navy : color.muted} />
            <Text style={{ fontFamily: font.semibold, fontSize: 13, color: tab === t.id ? color.navy : color.muted }}>{t.label}</Text>
            {t.lock && <Icon name="lock" size={14} tint={color.warn} />}
          </Pressable>
        ))}
      </View>
      {tab === "chat" && <Chat key={p.q} initialQuestion={p.q ?? ""} />}
      {tab === "summary" && <SummaryTab />}
      {tab === "reader" && <Reader contractId={p.contract} focusClause={p.clause} />}
    </Screen>
  );
}
