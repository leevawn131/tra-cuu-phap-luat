import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Quota from "./Quota";
import Upgrade from "../Upgrade";
import { CitationCard } from "../Cite";
import { Card, Chip, Disclaimer, H2, H3, Muted, Row, Small } from "../ui";
import Icon from "../Icon";
import { explain } from "../../api/ai";
import type { AiAnswer } from "../../api/ai";
import { AuthError } from "../../api/auth";
import { canUse } from "../../shared/config/plans";
import { norm } from "../../shared/lib/format";
import { useApp } from "../../shared/state/context";
import { color, font, radius, shadow, space, TAP } from "../../theme";

type Mode = "explain" | "basis" | "related";
type Sel = { clauseId: string; start: number; end: number };
const modeLabel: Record<Mode, string> = { explain: "Giải thích", basis: "Căn cứ pháp lý", related: "Điều khoản liên quan" };

/** Bôi đen trên mobile: chạm từ đầu rồi chạm từ cuối để chọn đoạn (RN không có sự kiện bôi đen cho Text). */
export default function Reader({ contractId, focusClause }: { contractId?: string; focusClause?: string }) {
  const app = useApp();
  const [cid, setCid] = useState(contractId ?? app.contracts[0]?.id ?? "");
  const [sel, setSel] = useState<Sel | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [canned, setCanned] = useState<AiAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (!canUse(app.plan, "highlightAsk")) return <Upgrade title="Bôi đen để hỏi ngay trên hợp đồng là tính năng Premium" desc="Chọn một đoạn trong hợp đồng để được giải thích, xem căn cứ pháp lý và các điều khoản liên quan." />;
  const contract = app.contracts.find((c) => c.id === cid) ?? app.contracts[0];
  if (!contract) return <Upgrade title="Bạn chưa có hợp đồng nào" desc="Hãy thêm hợp đồng ở mục Hợp đồng của tôi hoặc soạn từ Hợp đồng mẫu." />;
  // Hợp đồng lưu trước đây có thể dồn nội dung vào tiêu đề ("Điều 1. Thời hạn từ ngày..."): tách ra để vẫn chọn được chữ
  const clauses = contract.clauses.map((c) => (c.text ? c : { ...c, title: c.title.match(/^Điều\s+\d+[a-z]?/i)?.[0] ?? c.title, text: c.title.replace(/^Điều\s+\d+[a-z]?\s*[.:]?\s*/i, "") }));

  const words = (t: string) => t.split(/(\s+)/);
  const quote = sel ? words(clauses.find((c) => c.id === sel.clauseId)?.text ?? "").slice(sel.start, sel.end + 1).join("").trim() : "";

  const relatedIds = (): Set<string> => {
    if (!sel) return new Set();
    const own = clauses.find((c) => c.id === sel.clauseId);
    const text = norm(quote);
    const tags = new Set([...(own?.tags ?? []), ...clauses.flatMap((c) => c.tags).filter((t) => text.includes(norm(t)))]);
    return new Set(clauses.filter((c) => c.id !== sel.clauseId && c.tags.some((t) => tags.has(t))).map((c) => c.id));
  };
  const related = mode ? relatedIds() : new Set<string>();

  const tap = (clauseId: string, i: number) => {
    setMode(null); setCanned(null); setErr("");
    setSel((s) => {
      if (!s || s.clauseId !== clauseId || s.start !== s.end) return { clauseId, start: i, end: i };
      return { clauseId, start: Math.min(s.start, i), end: Math.max(s.end, i) };
    });
  };

  const ask = async (m: Mode) => {
    setMode(m); setErr("");
    if (m === "related") return;
    if (!app.consumeQuestion()) { setErr("Bạn đã hết lượt hỏi hôm nay."); return; }
    setBusy(true);
    const own = clauses.find((c) => c.id === sel?.clauseId);
    const context = `${contract.name} (${contract.kind}). ${own ? `${own.title}: ${own.text}` : ""}`;
    try { setCanned(await explain(quote, m, context)); }
    catch (e) { setErr(e instanceof AuthError ? e.message : "Không lấy được câu trả lời. Hãy thử lại."); }
    finally { setBusy(false); }
  };

  const relatedClauses = clauses.filter((c) => related.has(c.id));
  return (
    <View style={{ gap: space[4] }}>
      <Quota />
      <Row>{app.contracts.map((c) => <Chip key={c.id} label={c.name} active={c.id === contract.id} onPress={() => { setCid(c.id); setSel(null); setMode(null); }} />)}</Row>
      <Muted><Icon name="text_select_start" size={16} /> Chạm một từ rồi chạm từ cuối để chọn đoạn cần hỏi.</Muted>
      <Card style={{ gap: space[2] }}>
        <H2>{contract.name}</H2>
        {clauses.map((c) => {
          const isRel = related.has(c.id);
          const focus = (!sel && focusClause === c.id) || sel?.clauseId === c.id;
          return (
            <View key={c.id} style={{ padding: space[3], borderRadius: radius.md, borderWidth: 1, borderColor: isRel ? color.warnBorder : focus ? color.emerald : "transparent", backgroundColor: isRel ? color.mark : focus ? color.emerald50 : "transparent", gap: 4 }}>
              <Text style={{ fontFamily: font.semibold, fontSize: 15, color: color.navy }}>{c.title}</Text>
              <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 28, color: color.ink }}>
                {words(c.text).map((w, i) => {
                  const on = sel?.clauseId === c.id && i >= sel.start && i <= sel.end;
                  return /^\s+$/.test(w) ? <Text key={i}>{w}</Text> : <Text key={i} accessibilityRole="button" onPress={() => tap(c.id, i)} style={on ? { backgroundColor: color.navy, color: color.white } : undefined}>{w}</Text>;
                })}
              </Text>
            </View>
          );
        })}
      </Card>

      {sel && (
        <View style={{ backgroundColor: color.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space[4], gap: space[3], borderWidth: 1, borderColor: color.line, ...shadow.float }}>
          <Row style={{ justifyContent: "space-between" }}>
            <H3>{mode ? modeLabel[mode] : "Hỏi về đoạn đã chọn"}</H3>
            <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={() => { setSel(null); setMode(null); setCanned(null); }} style={{ width: TAP, height: TAP, alignItems: "center", justifyContent: "center" }}><Icon name="close" /></Pressable>
          </Row>
          <Text style={{ fontFamily: font.regular, fontStyle: "italic", borderLeftWidth: 3, borderLeftColor: color.emerald, paddingLeft: space[2], color: color.ink }}>{quote}</Text>
          <Row>{(Object.keys(modeLabel) as Mode[]).map((m) => <Chip key={m} label={modeLabel[m]} active={mode === m} onPress={() => void ask(m)} />)}</Row>
          {!!err && <Text style={{ color: color.danger, fontFamily: font.regular }}>{err}</Text>}
          {mode === "related" && (relatedClauses.length === 0 ? <Muted>Không tìm thấy điều khoản liên quan rõ ràng.</Muted> : <View style={{ gap: 4 }}>{relatedClauses.map((c) => <Text key={c.id} style={{ fontFamily: font.semibold, color: color.ink }}>{c.title} (đã tô nhẹ)</Text>)}</View>)}
          {mode && mode !== "related" && (busy || !canned ? <Muted>Đang tra cứu căn cứ...</Muted> : (
            <View style={{ gap: space[2] }}>
              {mode === "explain" && <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink }}>{canned.text}</Text>}
              {!!canned.notice && <Muted>{canned.notice}</Muted>}
              {mode === "basis" && canned.citations.length === 0 && <Text style={{ fontFamily: font.regular, color: color.ink }}>{canned.text}</Text>}
              {canned.citations.length > 0 && <Small>Căn cứ (chạm để xem nguồn)</Small>}
              {canned.citations.map((c) => <CitationCard key={c.label} c={c} />)}
              {canned.sample && <Small>Câu trả lời mẫu (dữ liệu minh hoạ)</Small>}
            </View>
          ))}
          <Disclaimer />
        </View>
      )}
    </View>
  );
}
