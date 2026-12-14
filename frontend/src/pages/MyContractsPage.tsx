import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import ContractCard from "../components/common/ContractCard";
import UpgradePrompt from "../components/common/UpgradePrompt";
import Chip from "../components/ui/Chip";
import Icon from "../components/ui/Icon";
import EmptyState from "../components/ui/EmptyState";
import TextField from "../components/ui/TextField";
import { contractStatus } from "../lib/contract";
import { matches } from "../lib/format";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

const filters = [["all", "Tất cả"], ["active", "Còn hạn"], ["soon", "Sắp hết hạn"], ["expired", "Đã hết hạn"]] as const;

export default function MyContractsPage() {
  const app = useApp();
  const [f, setF] = useState<string>("all");
  const [q, setQ] = useState("");
  const allowed = canUse(app.plan, "myContracts");
  const list = app.contracts.filter((c) => (f === "all" || contractStatus(c).key === f) && (!q || matches(`${c.name} ${c.parties} ${c.kind}`, q)));
  return (
    <main>
      <PageHead title="Hợp đồng của tôi" desc="Lưu hợp đồng một nơi, không bỏ lỡ hạn đóng tiền, ngày hết hạn và gia hạn." crumbs={[{ label: "Hợp đồng của tôi" }]} />
      <div className="container page-body">
        {!allowed ? (
          <div className="stack">
            <UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Lưu hợp đồng, nhận nhắc hạn trước 7 ngày và 1 ngày, và được cảnh báo khi có văn bản pháp luật mới ảnh hưởng đến hợp đồng của bạn." />
            <p className="muted">Bạn vẫn có thể xem và điền thử <Link to="/hop-dong-mau">Hợp đồng mẫu</Link> miễn phí.</p>
          </div>
        ) : (
          <>
            <div className="toolbar">
              <TextField className="search-field" label="Tìm hợp đồng" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tên hợp đồng hoặc bên liên quan" />
              <div className="chips-row" role="group" aria-label="Trạng thái">
                {filters.map(([k, l]) => <Chip key={k} active={f === k} onClick={() => setF(k)}>{l}</Chip>)}
              </div>
              <Link className="ui-btn ui-btn--primary" to="/hop-dong-cua-toi/them"><Icon name="add" size={20} /> Thêm hợp đồng</Link>
            </div>
            {app.contracts.length === 0 ? (
              <EmptyState icon="folder_open" title="Bạn chưa có hợp đồng nào" description="Thêm hợp đồng đầu tiên bằng cách tải ảnh, PDF hoặc Word. Hệ thống sẽ tự trích xuất các mốc thời gian để bạn kiểm tra." action={<Link className="ui-btn ui-btn--primary" to="/hop-dong-cua-toi/them">Thêm hợp đồng đầu tiên</Link>} />
            ) : list.length === 0 ? (
              <EmptyState icon="search_off" title="Không có hợp đồng phù hợp" description="Thử đổi bộ lọc hoặc từ khoá." />
            ) : (
              <div className="cards cards--2">{list.map((c) => <ContractCard key={c.id} c={c} />)}</div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
