import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { ContractItem } from "../../src/components/Lists";
import Reminders from "../../src/components/Reminders";
import { computeReminders, urgentCount } from "../../src/shared/lib/reminders";
import { Button, Chip, Empty, Field, H2, Row } from "../../src/components/ui";
import { contractStatus } from "../../src/shared/lib/contract";
import { matches } from "../../src/shared/lib/format";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";
import { space } from "../../src/theme";

const filters = [["all", "Tất cả"], ["active", "Còn hạn"], ["soon", "Sắp hết hạn"], ["expired", "Đã hết hạn"], ["terminated", "Đã chấm dứt"]] as const;

export default function MyContracts() {
  const app = useApp();
  const router = useRouter();
  const [f, setF] = useState<string>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("end");
  const reminders = computeReminders(app.contracts, app.reminders.days);
  const urgent = reminders.filter((r) => r.level !== "soon");
  const text = (c: (typeof app.contracts)[number]) => `${c.name} ${c.parties} ${c.kind} ${c.notes ?? ""} ${c.keyClauses.join(" ")} ${c.clauses.map((x) => `${x.title} ${x.text}`).join(" ")}`;
  const list = app.contracts
    .filter((c) => (f === "all" || contractStatus(c).key === f) && (!q || matches(text(c), q)))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "vi") : sort === "start" ? b.startDate.localeCompare(a.startDate) : a.endDate.localeCompare(b.endDate)));
  return (
    <Screen back={false} title="Hợp đồng của tôi">
      {!canUse(app.plan, "myContracts") ? (
        <Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Lưu hợp đồng, nhận nhắc hạn trước 7 ngày và 1 ngày, và được cảnh báo khi có văn bản pháp luật mới ảnh hưởng đến hợp đồng của bạn." />
      ) : (
        <View style={{ gap: space[4] }}>
          {urgent.length > 0 && (<View style={{ gap: space[3] }}><H2>Cần xử lý ({urgentCount(reminders)})</H2><Reminders items={urgent.slice(0, 3)} /></View>)}
          <Field label="Tìm nhanh hợp đồng" value={q} onChangeText={setQ} placeholder="Tên, bên liên quan, điều khoản..." />
          <Row>{[["end", "Hết hạn gần nhất"], ["start", "Mới bắt đầu"], ["name", "Theo tên"]].map(([k, l]) => <Chip key={k} label={l} active={sort === k} onPress={() => setSort(k)} />)}</Row>
          <Row>{filters.map(([k, l]) => <Chip key={k} label={l} active={f === k} onPress={() => setF(k)} />)}</Row>
          <Button title="Thêm hợp đồng" icon="add" onPress={() => router.push("/contract/add")} />
          {app.contracts.length === 0 ? <Empty icon="folder_open" title="Bạn chưa có hợp đồng nào" desc="Thêm hợp đồng đầu tiên bằng cách chụp ảnh hoặc chọn tệp." />
            : list.length === 0 ? <Empty icon="search_off" title="Không có hợp đồng phù hợp" desc="Thử đổi bộ lọc hoặc từ khoá." />
            : list.map((c) => <ContractItem key={c.id} c={c} />)}
        </View>
      )}
    </Screen>
  );
}
