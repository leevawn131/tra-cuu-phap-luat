import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";
import { color, font } from "../../src/theme";
import Icon from "../../src/components/Icon";
import { useApp } from "../../src/shared/state/context";
import { sampleAlerts } from "../../src/shared/data/contracts";
import { canUse } from "../../src/shared/config/plans";
import { computeReminders, urgentCount } from "../../src/shared/lib/reminders";

export default function TabsLayout() {
  const app = useApp();
  const unread = canUse(app.plan, "contractAlerts") ? sampleAlerts.filter((a) => !app.readAlerts.includes(a.id)).length + urgentCount(computeReminders(app.contracts, app.reminders.days)) : 0;
  const tab = (title: string, icon: string) => ({
    title,
    tabBarIcon: ({ color: c }: { color: ColorValue }) => <Icon name={icon} tint={c} />,
  });
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.emerald700, tabBarInactiveTintColor: color.muted, tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 }, tabBarStyle: { minHeight: 60, paddingBottom: 6, paddingTop: 6, borderTopColor: color.line } }}>
      <Tabs.Screen name="index" options={tab("Trang chủ", "home")} />
      <Tabs.Screen name="ai" options={tab("AI pháp luật", "smart_toy")} />
      <Tabs.Screen name="my-contracts" options={tab("Hợp đồng", "folder_managed")} />
      <Tabs.Screen name="notifications" options={{ ...tab("Thông báo", "notifications"), tabBarBadge: unread > 0 ? unread : undefined }} />
      <Tabs.Screen name="account" options={tab("Tài khoản", "account_circle")} />
    </Tabs>
  );
}
