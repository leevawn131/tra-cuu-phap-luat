// Token thiết kế VNeLaw cho mobile. Khớp frontend/src/styles/tokens.css (navy #042656, emerald #028B5F lấy từ logo).
export const color = {
  navy: "#042656",
  navy700: "#0a3a7a",
  navy900: "#021a3c",
  emerald: "#028b5f",
  emerald700: "#02704d",
  emerald100: "#d9f2e9",
  emerald50: "#eef9f4",
  bg: "#f6f8fb",
  surface: "#ffffff",
  surface2: "#eef2f7",
  ink: "#0e1b2e",
  muted: "#55637a",
  line: "#d9e0ea",
  white: "#ffffff",
  onDark: "#dbe6f5",
  mint: "#a8e8cf",
  warn: "#8a5300",
  warnBg: "#fdf0d5",
  warnBorder: "#f2d08a",
  danger: "#b3261e",
  dangerBg: "#fbe3e0",
  ok: "#1b7a4b",
  okBg: "#dcf3e6",
  info: "#1d5fb8",
  infoBg: "#e4eefb",
  mark: "#fff6dc",
  overlay: "rgba(2, 26, 60, 0.55)",
  glass: "rgba(255, 255, 255, 0.16)",
} as const;

// Thang khoảng cách 4/8
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48, 8: 64 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;
export const TAP = 44; // vùng bấm tối thiểu

export const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

export const shadow = {
  card: { shadowColor: "#042656", shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  float: { shadowColor: "#042656", shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
} as const;
