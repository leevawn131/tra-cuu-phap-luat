import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import ContractSubNav from "../components/contracts/ContractSubNav";
import AsyncView from "../components/common/AsyncView";
import Chip from "../components/ui/Chip";
import Icon from "../components/ui/Icon";
import Badge from "../components/ui/Badge";
import TextField from "../components/ui/TextField";
import { useAsync } from "../hooks/useAsync";
import { useQueryParam } from "../hooks/useQueryParam";
import { api } from "../api";
import { templateKinds } from "../data/templates";

export default function TemplatesPage() {
  const [q, setQ] = useQueryParam("q");
  const [kind, setKind] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchTemplates(q, kind), `${q}|${kind}`);
  return (
    <main>
      <PageHead
        icon="edit_note"
        title="Hợp đồng mẫu"
        desc="Chọn mẫu, điền thông tin theo từng bước và xem trước hợp đồng. Xem và điền thử miễn phí, lưu vào Hợp đồng của tôi là gói Premium."
        crumbs={[{ label: "Hợp đồng mẫu" }]}
      />
      <div className="container page-body">
        <ContractSubNav active="templates" />
        <div className="toolbar">
          <TextField className="search-field" label="Tìm mẫu hợp đồng" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: thuê nhà, lao động" />
          <div className="chips-row" role="group" aria-label="Loại hợp đồng">
            <Chip active={kind === ""} onClick={() => setKind("")}>Tất cả</Chip>
            {templateKinds.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}
          </div>
        </div>
        <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có mẫu phù hợp", description: "Thử từ khoá khác hoặc bỏ chọn loại hợp đồng." }}>
          {(items) => (
            <div className="cards">
              {items.map((t) => (
                <article key={t.id} className="ui-card template-card">
                  <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span className="service-icon tone-icon--amber"><Icon name={t.icon} size={26} /></span>
                    {t.popular && <Badge tone="warn">Dùng nhiều</Badge>}
                  </div>
                  <div className="row" style={{ gap: 6 }}><Badge tone="brand">{t.kind}</Badge><Badge tone="neutral">Dữ liệu minh hoạ</Badge></div>
                  <h3>{t.name}</h3>
                  <p className="muted template-desc">{t.desc}</p>
                  <p className="small muted" style={{ margin: 0 }}>{t.clauses.length} điều khoản chuẩn có giải thích</p>
                  <div className="template-foot">
                    <Link className="ui-btn ui-btn--primary" style={{ width: "100%" }} to={`/hop-dong-mau/${t.id}`}>Soạn hợp đồng</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </AsyncView>
      </div>
    </main>
  );
}
