import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Dimensions, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { navItems } from "../nav";
import { color, font, space, TAP } from "../theme";
import { useApp } from "../shared/state/context";
import Icon from "./Icon";
import { Button } from "./ui";

const Ctx = createContext<{ open: () => void }>({ open: () => undefined });
export const useDrawer = () => useContext(Ctx);

/** Ngăn kéo menu (nút 3 gạch). Tự viết bằng Modal và Animated để không cần thư viện gesture. */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [x] = useState(() => new Animated.Value(-1));
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const width = Math.min(340, Dimensions.get("window").width * 0.86);

  useEffect(() => {
    if (visible) Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [visible, x]);

  const close = (then?: () => void) => {
    Animated.timing(x, { toValue: -1, duration: 160, useNativeDriver: true }).start(() => {
      setVisible(false);
      then?.();
    });
  };
  const go = (href: string) => close(() => router.push(href as never));

  return (
    <Ctx.Provider value={{ open: () => setVisible(true) }}>
      {children}
      <Modal visible={visible} transparent animationType="none" onRequestClose={() => close()} statusBarTranslucent>
        <View style={{ flex: 1, flexDirection: "row" }}>
          <Animated.View style={[st.panel, { width, paddingTop: insets.top, paddingBottom: insets.bottom, transform: [{ translateX: x.interpolate({ inputRange: [-1, 0], outputRange: [-width, 0] }) }] }]}>
            <View style={st.head}>
              <Image source={require("../../assets/VNeLaw_logo.png")} style={{ width: 36, height: 38 }} resizeMode="contain" accessibilityLabel="VNeLaw" />
              <Text style={st.brand}>VNeLaw</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Đóng menu" onPress={() => close()} style={st.iconBtn}><Icon name="close" /></Pressable>
            </View>
            <ScrollView>
              {navItems.map((it) => (
                <View key={it.label}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: it.children ? expanded === it.label : undefined }} style={st.row}
                    onPress={() => (it.children ? setExpanded(expanded === it.label ? null : it.label) : go(it.href ?? "/"))}>
                    <Icon name={it.icon} tint={color.navy} />
                    <Text style={st.rowText}>{it.label}</Text>
                    {it.children && <Icon name={expanded === it.label ? "expand_less" : "expand_more"} />}
                  </Pressable>
                  {it.children && expanded === it.label && (
                    <View style={{ backgroundColor: color.surface2 }}>
                      {it.children.map((c) => (
                        <Pressable key={c.href} accessibilityRole="button" style={st.sub} onPress={() => go(c.href)}><Text style={st.subText}>{c.label}</Text></Pressable>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
            <View style={{ padding: space[4], gap: space[2], borderTopWidth: 1, borderTopColor: color.line }}>
              <Button title={user ? "Tài khoản" : "Đăng nhập"} icon="account_circle" onPress={() => go(user ? "/account" : "/login")} />
              <Button title="Bảng giá" variant="secondary" onPress={() => go("/pricing")} />
            </View>
          </Animated.View>
          <Pressable accessibilityLabel="Đóng menu" style={{ flex: 1, backgroundColor: color.overlay }} onPress={() => close()} />
        </View>
      </Modal>
    </Ctx.Provider>
  );
}

const st = StyleSheet.create({
  panel: { backgroundColor: color.white },
  head: { flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[4], paddingVertical: space[3], borderBottomWidth: 1, borderBottomColor: color.line },
  brand: { flex: 1, fontFamily: font.bold, fontSize: 20, color: color.navy },
  iconBtn: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center" },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4] },
  rowText: { flex: 1, fontFamily: font.semibold, fontSize: 16, color: color.ink },
  sub: { minHeight: TAP, justifyContent: "center", paddingLeft: space[7] + space[2] },
  subText: { fontFamily: font.regular, fontSize: 15, color: color.ink },
});
