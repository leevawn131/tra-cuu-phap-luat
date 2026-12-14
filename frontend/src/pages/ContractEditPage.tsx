import { Link, useNavigate, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import UpgradePrompt from "../components/common/UpgradePrompt";
import ContractForm from "../components/contracts/ContractForm";
import EmptyState from "../components/ui/EmptyState";
import { canUse } from "../config/plans";
import { useApp } from "../state/context";

export default function ContractEditPage() {
  const { id = "" } = useParams();
  const app = useApp();
  const navigate = useNavigate();
  const c = app.contracts.find((x) => x.id === id);
  if (!canUse(app.plan, "myContracts")) return <main className="container page-body"><UpgradePrompt title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để chỉnh sửa hợp đồng." /></main>;
  if (!c) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy hợp đồng" action={<Link className="ui-btn ui-btn--primary" to="/hop-dong-cua-toi">Về danh sách</Link>} /></main>;
  return (
    <main>
      <PageHead title="Chỉnh sửa hợp đồng" crumbs={[{ label: "Hợp đồng của tôi", to: "/hop-dong-cua-toi" }, { label: c.name, to: `/hop-dong-cua-toi/${c.id}` }, { label: "Chỉnh sửa" }]} />
      <div className="container page-body">
        <ContractForm initial={c} submitLabel="Lưu thay đổi" onCancel={() => navigate(-1)}
          onSubmit={(n) => { app.updateContract(c.id, { ...n, sample: c.sample }); navigate(`/hop-dong-cua-toi/${c.id}`); }} />
      </div>
    </main>
  );
}
