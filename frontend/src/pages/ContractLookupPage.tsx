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

export default function ContractLookupPage() {
  const [q, setQ] = useQueryParam("q");
  const [kind, setKind] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchTemplates(q, kind), `${q}|${kind}`);
  return (
    <main>
      <PageHead
        icon="search"
        title="Tra cứu hợp đồng"
        desc="Tìm loại hợp đồng, xem các điều khoản thường gặp và lưu ý trước khi ký."
        crumbs={[{ label: "Tra cứu hợp đồng" }]}
      />
      <div className="container page-body">
        <ContractSubNav active="lookup" />
        <div className="ui-card row" style={{ marginBottom: 24, justifyContent: "space-between" }}>
          <div>
            <strong>Bạn đã có hợp đồng cần đọc?</strong>
            <p className="muted" style={{ margin: 0 }}>Dán nội dung để được tóm tắt, hoặc bôi đen để hỏi ngay trên hợp đồng.</p>
          </div>
          <div className="row">
            <Link className="ui-btn ui-btn--primary" to="/ai?tab=summary"><Icon name="summarize" size={20} /> Tóm tắt hợp đồng</Link>
            <Link className="ui-btn ui-btn--secondary" to="/ai?tab=reader"><Icon name="text_select_start" size={20} /> Bôi đen để hỏi</Link>
          </div>
        </div>
        <div className="toolbar">
          <TextField className="search-field" label="Tìm loại hợp đồng hoặc điều khoản" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: thuê nhà, đặt cọc, thử việc" />
          <div className="chips-row" role="group" aria-label="Lĩnh vực">
            <Chip active={kind === ""} onClick={() => setKind("")}>Tất cả</Chip>
            {templateKinds.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}
          </div>
        </div>
        <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có loại hợp đồng phù hợp", description: "Thử từ khoá khác hoặc bỏ bộ lọc." }}>
          {(items) => (
            <div className="cards">
              {items.map((t) => (
                <article key={t.id} className="ui-card template-card">
                  <span className="service-icon tone-icon--navy"><Icon name={t.icon} size={26} /></span>
                  <div className="row" style={{ gap: 6 }}><Badge tone="brand">{t.kind}</Badge><Badge tone="neutral">Dữ liệu minh hoạ</Badge></div>
                  <h3>{t.name}</h3>
                  <p className="muted template-desc">{t.desc}</p>
                  <p className="small muted" style={{ margin: 0 }}>{t.clauses.length} điều khoản thường gặp</p>
                  <div className="row template-foot">
                    <Link className="ui-btn ui-btn--secondary ui-btn--sm" to={`/hop-dong-mau/${t.id}`}>Xem mẫu</Link>
                    <Link className="ui-btn ui-btn--ghost ui-btn--sm" to={`/ai?q=${encodeURIComponent(`${t.name} cần lưu ý điều gì?`)}`}><Icon name="smart_toy" size={18} /> Hỏi AI</Link>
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
