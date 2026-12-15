import { MaterialIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";
import { color } from "../theme";

type Name = ComponentProps<typeof MaterialIcons>["name"];

// Tên icon trên web (Material Symbols) -> MaterialIcons trên mobile, khi hai bộ đặt tên khác nhau.
const MAP: Record<string, Name> = {
  folder_managed: "folder-special",
  text_select_start: "text-fields",
  workspace_premium: "workspace-premium",
  expand_more: "expand-more",
  expand_less: "expand-less",
  chevron_right: "chevron-right",
  arrow_forward: "arrow-forward",
  check_circle: "check-circle",
  radio_button_unchecked: "radio-button-unchecked",
};

export default function Icon({ name, size = 24, tint = color.ink }: { name: string; size?: number; tint?: ColorValue }) {
  const n = (MAP[name] ?? name.replace(/_/g, "-")) as Name;
  return <MaterialIcons name={n} size={size} color={tint as string} accessibilityElementsHidden importantForAccessibility="no" />;
}
