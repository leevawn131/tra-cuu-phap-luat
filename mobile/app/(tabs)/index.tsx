import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import { Badge, Card, Chip, H2, Muted, Row, SampleTag } from "../../src/components/ui";
import Icon from "../../src/components/Icon";
import { color, font, radius, space, TAP } from "../../src/theme";
import { aiQuestions, popularSearches, services } from "../../src/data/home";
import { latestNews } from "../../src/shared/data/news";
import { documents } from "../../src/shared/data/documents";
import { fmtDate } from "../../src/shared/lib/format";

export default function Home() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const search = (text: string) => router.push((`/documents?q=${encodeURIComponent(text.trim())}`) as never);
  return (
    <Screen back={false} style={{ padding: 0, gap: 0 }}>
      <View style={{ backgroundColor: color.navy, padding: space[4], paddingBottom: space[6], gap: space[3] }}>
        <Text style={{ fontFamily: font.semibold, color: color.mint, fontSize: 13 }}>Tra cứu dễ dàng – Hiểu luật rõ ràng – Vững vàng pháp lý</Text>
        <Text accessibilityRole="header" style={{ fontFamily: font.bold, fontSize: 30, lineHeight: 36, color: color.white }}>Đồng hành cùng người dân vào kỷ nguyên mới</Text>
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: color.white, borderRadius: radius.pill, paddingLeft: space[4], minHeight: 52 }}>
          <Icon name="search" tint={color.muted} />
          <TextInput accessibilityLabel="Tìm kiếm văn bản" value={q} onChangeText={setQ} onSubmitEditing={() => search(q)} returnKeyType="search" placeholder="Từ khoá, số hiệu văn bản" placeholderTextColor={color.muted}
            style={{ flex: 1, minHeight: TAP, paddingHorizontal: space[2], fontFamily: font.regular, fontSize: 16, color: color.ink }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Tìm" onPress={() => search(q)} style={{ minHeight: 44, paddingHorizontal: space[4], margin: 4, borderRadius: radius.pill, backgroundColor: color.emerald700, justifyContent: "center" }}>
            <Text style={{ fontFamily: font.semibold, color: color.white }}>Tìm</Text>
          </Pressable>
        </View>
        <Row>{popularSearches.map((p) => <Chip key={p} label={p} onPress={() => search(p)} />)}</Row>
      </View>

      <View style={{ padding: space[4], gap: space[5] }}>
        <Card style={{ backgroundColor: color.navy700, borderColor: color.navy700, gap: space[2] }}>
          <Badge tone="brand">Trợ lý AI pháp lý</Badge>
          <Text style={{ fontFamily: font.bold, fontSize: 20, color: color.white }}>Giải đáp và phân tích văn bản ngay khi bạn cần</Text>
          <Text style={{ fontFamily: font.regular, color: color.onDark }}>Câu trả lời dễ hiểu, kèm căn cứ để bạn tự kiểm chứng.</Text>
          <Row>{aiQuestions.map((a) => <Chip key={a} label={a} onPress={() => router.push(`/ai?q=${encodeURIComponent(a)}` as never)} />)}</Row>
        </Card>

        <View style={{ gap: space[3] }}>
          <H2>Mọi việc pháp lý trong một nơi</H2>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}>
            {services.map((s) => (
              <Card key={s.title} onPress={() => router.push(s.href as never)} style={{ width: "48%", flexGrow: 1, gap: space[1], minHeight: 120 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: color.emerald50, alignItems: "center", justifyContent: "center" }}><Icon name={s.icon} size={26} tint={color.emerald700} /></View>
                  {s.premium && <Icon name="lock" size={18} tint={color.warn} />}
                </View>
                <Text style={{ fontFamily: font.semibold, fontSize: 15, color: color.navy }}>{s.title}</Text>
                <Muted style={{ fontSize: 13, lineHeight: 18 }}>{s.premium ? "Gói Premium. " : ""}{s.desc}</Muted>
              </Card>
            ))}
          </View>
        </View>

        <View style={{ gap: space[3] }}>
          <Row style={{ justifyContent: "space-between" }}><H2>Tin tức pháp luật</H2><Pressable accessibilityRole="link" onPress={() => router.push("/news")} style={{ minHeight: TAP, justifyContent: "center" }}><Text style={{ fontFamily: font.semibold, color: color.emerald700 }}>Xem tất cả</Text></Pressable></Row>
          <SampleTag />
          {latestNews.slice(0, 3).map((n) => (
            <Card key={n.id} onPress={() => router.push(`/news/${n.id}` as never)} style={{ gap: space[1] }}>
              <Row><Badge tone="brand">{n.category}</Badge><Muted style={{ fontSize: 13 }}>{fmtDate(n.date)}</Muted></Row>
              <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.navy }}>{n.title}</Text>
            </Card>
          ))}
        </View>

        <View style={{ gap: space[3] }}>
          <Row style={{ justifyContent: "space-between" }}><H2>Văn bản mới có hiệu lực</H2><Pressable accessibilityRole="link" onPress={() => router.push("/documents?mode=moi" as never)} style={{ minHeight: TAP, justifyContent: "center" }}><Text style={{ fontFamily: font.semibold, color: color.emerald700 }}>Xem tất cả</Text></Pressable></Row>
          {documents.filter((d) => d.isNew).slice(0, 3).map((d) => (
            <Card key={d.id} onPress={() => router.push(`/documents/${d.id}` as never)} style={{ gap: space[1] }}>
              <Row><Badge tone="ok">{d.status}</Badge><SampleTag /></Row>
              <Text style={{ fontFamily: font.semibold, fontSize: 16, color: color.navy }}>{d.title}</Text>
              <Muted style={{ fontSize: 13 }}>{d.number} | {d.issuer}</Muted>
            </Card>
          ))}
        </View>
      </View>
    </Screen>
  );
}
