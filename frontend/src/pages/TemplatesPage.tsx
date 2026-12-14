import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import AsyncView from "../components/common/AsyncView";
import Chip from "../components/ui/Chip";
import Icon from "../components/ui/Icon";
import Badge from "../components/ui/Badge";
import TextField from "../components/ui/TextField";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { templateKinds } from "../data/templates";

export default function TemplatesPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.searchTemplates(q, kind), `${q}|${kind}`);
  return (
    <main>
      <PageHead title="Hợp đồng mẫu" desc="Chọn mẫu, điền thông tin theo từng bước và xem trước hợp đồng. Xem và điền thử miễn phí, lưu vào Hợp đồng của tôi là gói Premium." crumbs={[{ label: "Hợp đồng mẫu" }]} />
      <div className="container page-body">
        <div className="toolbar">
          <TextField className="search-field" label="Tìm mẫu hợp đồng" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: thuê nhà, lao động" />
          <div className="chips-row" role="group" aria-label="Loại hợp đồng">
            <Chip active={kind === ""} onClick={() => setKind("")}>Tất cả</Chip>
            {templateKinds.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}
          </div>
        </div>
        <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không có mẫu phù hợp", description: "Thử từ khoá khác." }}>
          {(items) => (
            <div className="cards">
              {items.map((t) => (
                <article key={t.id} className="ui-card stack-sm">
                  <span className="service-icon"><Icon name={t.icon} size={28} /></span>
                  <div className="row"><Badge tone="brand">{t.kind}</Badge>{t.popular && <Badge tone="warn">Dùng nhiều</Badge>}<Badge tone="neutral">Dữ liệu minh hoạ</Badge></div>
                  <h3 style={{ margin: 0 }}>{t.name}</h3>
                  <p className="muted" style={{ margin: 0 }}>{t.desc}</p>
                  <Link className="ui-btn ui-btn--primary" to={`/hop-dong-mau/${t.id}`}>Soạn hợp đồng</Link>
                </article>
              ))}
            </div>
          )}
        </AsyncView>
      </div>
    </main>
  );
}
