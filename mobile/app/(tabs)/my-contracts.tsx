import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import { ContractItem } from "../../src/components/Lists";
import { Button, Chip, Empty, Field, Row } from "../../src/components/ui";
import { contractStatus } from "../../src/shared/lib/contract";
import { matches } from "../../src/shared/lib/format";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";
import { space } from "../../src/theme";

const filters = [["all", "Tất cả"], ["active", "Còn hạn"], ["soon", "Sắp hết hạn"], ["expired", "Đã hết hạn"]] as const;

export default function MyContracts() {
  const app = useApp();
  const router = useRouter();
  const [f, setF] = useState<string>("all");
  const [q, setQ] = useState("");
  const list = app.contracts.filter((c) => (f === "all" || contractStatus(c).key === f) && (!q || matches(`${c.name} ${c.parties}`, q)));
  return (
    <Screen back={false} title="Hợp đồng của tôi">
      {!canUse(app.plan, "myContracts") ? (
        <Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Lưu hợp đồng, nhận nhắc hạn trước 7 ngày và 1 ngày, và được cảnh báo khi có văn bản pháp luật mới ảnh hưởng đến hợp đồng của bạn." />
      ) : (
        <View style={{ gap: space[4] }}>
          <Field label="Tìm hợp đồng" value={q} onChangeText={setQ} placeholder="Tên hợp đồng hoặc bên liên quan" />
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
