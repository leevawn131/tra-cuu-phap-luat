import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { PressableProps, StyleProp, TextInputProps, ViewStyle } from "react-native";
import type { ReactNode } from "react";
import { color, font, radius, shadow, space, TAP } from "../theme";
import Icon from "./Icon";

export function T({ children, style, ...rest }: { children: ReactNode; style?: StyleProp<import("react-native").TextStyle> } & import("react-native").TextProps) {
  return <Text {...rest} style={[s.text, style]}>{children}</Text>;
}

export function Button({ title, onPress, variant = "primary", icon, loading, disabled, style, size }: {
  title: string; onPress?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger"; icon?: string; loading?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; size?: "md" | "lg";
}) {
  const off = disabled || loading;
  const bg = variant === "primary" ? color.emerald700 : variant === "danger" ? color.danger : variant === "secondary" ? color.surface : "transparent";
  const fg = variant === "primary" || variant === "danger" ? color.white : color.navy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!off, busy: !!loading }} disabled={off} onPress={onPress}
      style={({ pressed }) => [s.btn, size === "lg" && { minHeight: 52 }, { backgroundColor: bg, opacity: off ? 0.5 : pressed ? 0.85 : 1 }, variant === "secondary" && { borderWidth: 1, borderColor: color.navy }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Icon name={icon} size={20} tint={fg} /> : null}
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

const LAYOUT_KEYS = ["width", "flexGrow", "flexShrink", "flexBasis", "flex", "alignSelf", "margin", "marginTop", "marginBottom"] as const;

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  // Với thẻ bấm được, các thuộc tính bố cục (width, flex...) phải áp lên vùng Pressable bên ngoài.
  const flat = StyleSheet.flatten(style) ?? {};
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = { ...flat };
  for (const k of LAYOUT_KEYS) if (k in flat) { outer[k] = (flat as Record<string, unknown>)[k]; delete inner[k]; }
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [outer as ViewStyle, { opacity: pressed ? 0.9 : 1 }]}>
      <View style={[s.card, inner as ViewStyle, "width" in outer || "flexGrow" in outer ? { flex: 1 } : null]}>{children}</View>
    </Pressable>
  );
}

type Tone = "neutral" | "brand" | "ok" | "warn" | "danger";
const tones: Record<Tone, [string, string]> = {
  neutral: [color.surface2, color.muted], brand: [color.emerald100, color.emerald700], ok: [color.okBg, color.ok], warn: [color.warnBg, color.warn], danger: [color.dangerBg, color.danger],
};
export function Badge({ children, tone = "neutral" }: { children: string; tone?: Tone }) {
  return <View style={[s.badge, { backgroundColor: tones[tone][0] }]}><Text style={[s.badgeText, { color: tones[tone][1] }]}>{children}</Text></View>;
}
export const SampleTag = () => <Badge>Dữ liệu minh hoạ</Badge>;

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress}
      style={[s.chip, active && { backgroundColor: color.navy, borderColor: color.navy }]}>
      <Text style={[s.chipText, active && { color: color.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, error, hint, ...rest }: { label: string; error?: string; hint?: string } & TextInputProps) {
  return (
    <View style={{ gap: space[1] }}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={color.muted} {...rest}
        style={[s.input, rest.multiline && { minHeight: 110, textAlignVertical: "top", paddingTop: space[3] }, !!error && { borderColor: color.danger }]} />
      {(error || hint) && <Text style={[s.hint, !!error && { color: color.danger }]}>{error ?? hint}</Text>}
    </View>
  );
}

export function Skeleton({ h = 16, w = "100%" }: { h?: number; w?: number | `${number}%` }) {
  return <View style={{ height: h, width: w, borderRadius: 8, backgroundColor: color.surface2 }} />;
}

export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <View style={{ gap: space[3] }} accessibilityLabel="Đang tải">
      {Array.from({ length: rows }, (_, i) => <Card key={i} style={{ gap: space[2] }}><Skeleton w="40%" h={12} /><Skeleton h={18} /><Skeleton w="75%" h={12} /></Card>)}
    </View>
  );
}

export function Empty({ icon = "inbox", title, desc, action }: { icon?: string; title: string; desc?: string; action?: ReactNode }) {
  return (
    <View style={s.empty} accessibilityRole="summary">
      <Icon name={icon} size={40} tint={color.muted} />
      <Text style={[s.h3, { textAlign: "center" }]}>{title}</Text>
      {desc && <Text style={[s.text, { textAlign: "center", color: color.muted }]}>{desc}</Text>}
      {action}
    </View>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <Empty icon="wifi_off" title="Không tải được dữ liệu" desc="Hãy kiểm tra kết nối mạng rồi thử lại." action={<Button title="Thử lại" icon="refresh" onPress={onRetry} />} />;
}

export function Disclaimer() {
  return (
    <View style={{ flexDirection: "row", gap: space[2], alignItems: "flex-start" }}>
      <Icon name="info" size={16} tint={color.muted} />
      <Text style={[s.small, { flex: 1 }]}>Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.</Text>
    </View>
  );
}

export const H1 = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={s.h1}>{children}</Text>;
export const H2 = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={s.h2}>{children}</Text>;
export const H3 = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={s.h3}>{children}</Text>;
export const Muted = ({ children, style }: { children: ReactNode; style?: StyleProp<import("react-native").TextStyle> }) => <Text style={[s.text, { color: color.muted }, style]}>{children}</Text>;
export const Small = ({ children }: { children: ReactNode }) => <Text style={s.small}>{children}</Text>;
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }, style]}>{children}</View>;

export function Pill({ onPress, children, ...rest }: PressableProps & { children: ReactNode }) {
  return <Pressable onPress={onPress} {...rest}>{children}</Pressable>;
}

const s = StyleSheet.create({
  text: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  h1: { fontFamily: font.bold, fontSize: 26, lineHeight: 32, color: color.navy },
  h2: { fontFamily: font.bold, fontSize: 20, lineHeight: 26, color: color.navy },
  h3: { fontFamily: font.semibold, fontSize: 17, lineHeight: 23, color: color.navy },
  btn: { minHeight: TAP, paddingHorizontal: space[5], borderRadius: radius.md, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] },
  btnText: { fontFamily: font.semibold, fontSize: 16 },
  card: { backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, padding: space[4], ...shadow.card },
  badge: { alignSelf: "flex-start", paddingHorizontal: space[3], paddingVertical: 2, borderRadius: radius.pill },
  badgeText: { fontFamily: font.semibold, fontSize: 12 },
  chip: { minHeight: 40, paddingHorizontal: space[4], borderRadius: radius.pill, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, alignItems: "center", justifyContent: "center" },
  chipText: { fontFamily: font.medium, fontSize: 14, color: color.ink },
  label: { fontFamily: font.semibold, fontSize: 14, color: color.ink },
  input: { minHeight: TAP, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, paddingHorizontal: space[3], fontFamily: font.regular, fontSize: 16, color: color.ink, backgroundColor: color.surface },
  hint: { fontFamily: font.regular, fontSize: 13, color: color.muted },
  empty: { alignItems: "center", gap: space[2], paddingVertical: space[7], paddingHorizontal: space[4] },
});
