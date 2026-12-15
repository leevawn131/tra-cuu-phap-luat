import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import Icon from "./Icon";
import { Button, Disclaimer, Small } from "./ui";
import { color, font, radius, space, TAP } from "../theme";
import { docById } from "../shared/data/documents";
import type { ChatMessage, Citation } from "../shared/types";

export function CitationCard({ c }: { c: Citation }) {
  const router = useRouter();
  const doc = docById(c.docId);
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`Mở văn bản: ${c.label}`} onPress={() => router.push(`/documents/${c.docId}` as never)}
      style={({ pressed }) => ({ minHeight: TAP, flexDirection: "row", alignItems: "center", gap: space[2], padding: space[3], borderWidth: 1, borderColor: color.line, borderRadius: radius.md, backgroundColor: pressed ? color.emerald50 : color.white })}>
      <Icon name="menu_book" size={20} tint={color.emerald700} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.semibold, fontSize: 14, color: color.navy }}>{c.label}</Text>
        {c.note && <Small>{c.note}</Small>}
        {doc && <Small>Số hiệu {doc.number}</Small>}
      </View>
      <Icon name="open_in_new" size={18} tint={color.muted} />
    </Pressable>
  );
}

export function Bubble({ m, onFollowUp }: { m: ChatMessage; onFollowUp?: (q: string) => void }) {
  const router = useRouter();
  if (m.role === "user") {
    return <View style={{ alignSelf: "flex-end", maxWidth: "88%", backgroundColor: color.navy, padding: space[3], borderRadius: radius.lg, borderBottomRightRadius: 4 }}><Text style={{ fontFamily: font.regular, fontSize: 15, color: color.white }}>{m.text}</Text></View>;
  }
  return (
    <View style={{ alignSelf: "flex-start", maxWidth: "96%", backgroundColor: color.surface2, padding: space[3], borderRadius: radius.lg, borderTopLeftRadius: 4, gap: space[3] }}>
      <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink }}>{m.text}</Text>
      {m.citations && m.citations.length > 0 && (
        <View style={{ gap: space[2] }}><Small>Căn cứ (chạm để xem nguồn)</Small>{m.citations.map((c) => <CitationCard key={c.label} c={c} />)}</View>
      )}
      {m.followUps && onFollowUp && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          {m.followUps.map((f) => (
            <Pressable key={f} accessibilityRole="button" onPress={() => onFollowUp(f)} style={{ minHeight: 40, justifyContent: "center", paddingHorizontal: space[3], borderRadius: radius.pill, borderWidth: 1, borderColor: color.line, backgroundColor: color.white }}>
              <Text style={{ fontFamily: font.medium, fontSize: 13, color: color.ink }}>{f}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {m.suggestLawyer && <Button title="Vấn đề phức tạp? Hỏi luật sư" variant="secondary" icon="gavel" onPress={() => router.push("/lawyers/ask")} />}
      <Small>Câu trả lời mẫu (dữ liệu minh hoạ)</Small>
      <Disclaimer />
    </View>
  );
}
