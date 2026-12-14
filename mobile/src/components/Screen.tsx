import type { ReactNode } from "react";
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { color, font, space, TAP } from "../theme";
import { useApp } from "../shared/state/context";
import Icon from "./Icon";
import { useDrawer } from "./Drawer";

export function TopBar({ back }: { back?: boolean }) {
  const router = useRouter();
  const { open } = useDrawer();
  const { user } = useApp();
  return (
    <View style={st.bar}>
      {back ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={st.btn}><Icon name="arrow_back" tint={color.white} /></Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Mở menu" onPress={open} style={st.btn}><Icon name="menu" tint={color.white} /></Pressable>
      <Pressable accessibilityRole="link" accessibilityLabel="VNeLaw, về trang chủ" onPress={() => router.replace("/")} style={st.brand}>
        <View style={st.logoBox}><Image source={require("../../assets/VNeLaw_logo.png")} style={{ width: 26, height: 28 }} resizeMode="contain" /></View>
        <Text style={st.brandText}>VNeLaw</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={user ? "Tài khoản" : "Đăng nhập"} onPress={() => router.push(user ? "/account" : "/login")} style={st.btn}><Icon name="account_circle" tint={color.white} /></Pressable>
    </View>
  );
}

/** Khung màn hình: thanh trên có nút 3 gạch, vùng cuộn, khoảng đệm theo thang 4/8. */
export default function Screen({ children, back = true, title, scroll = true, style, onRefresh }: {
  children: ReactNode; back?: boolean; title?: string; scroll?: boolean; style?: StyleProp<ViewStyle>; onRefresh?: () => void;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.navy }} edges={["top"]}>
      <TopBar back={back} />
      <View style={{ flex: 1, backgroundColor: color.bg }}>
        {title && (
          <View style={st.title}><Text accessibilityRole="header" style={st.titleText}>{title}</Text></View>
        )}
        {scroll ? (
          <ScrollView contentContainerStyle={[{ padding: space[4], gap: space[4], paddingBottom: space[8] }, style]} keyboardShouldPersistTaps="handled"
            refreshControl={onRefresh ? <RefreshControl refreshing={false} onRefresh={onRefresh} /> : undefined}>
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1, padding: space[4], gap: space[4] }, style]}>{children}</View>
        )}
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", backgroundColor: color.navy, paddingHorizontal: space[2], minHeight: 56 },
  btn: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center" },
  brand: { flex: 1, flexDirection: "row", alignItems: "center", gap: space[2], minHeight: TAP },
  logoBox: { width: 34, height: 34, borderRadius: 8, backgroundColor: color.white, alignItems: "center", justifyContent: "center" },
  brandText: { fontFamily: font.bold, fontSize: 18, color: color.white },
  title: { paddingHorizontal: space[4], paddingTop: space[4] },
  titleText: { fontFamily: font.bold, fontSize: 24, color: color.navy },
});
