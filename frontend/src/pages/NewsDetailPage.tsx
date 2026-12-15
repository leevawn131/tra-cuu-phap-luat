import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import SampleTag from "../components/common/SampleTag";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { fmtDate } from "../lib/format";

export default function NewsDetailPage() {
  const { id = "" } = useParams();
  const { data: n, loading, error, retry } = useAsync(() => api.getNews(Number(id)), id);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const run = () => { setBusy(true); setTimeout(() => { setBusy(false); setDone(true); }, 800); };

  if (loading) return <main className="container page-body"><Skeleton height={32} width="70%" /><div style={{ height: 16 }} /><Skeleton height={240} /></main>;
  if (error) return <main className="container page-body"><EmptyState icon="wifi_off" title="Không tải được bài viết" action={<Button onClick={retry}>Thử lại</Button>} /></main>;
  if (!n) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy bài viết" action={<Link className="ui-btn ui-btn--primary" to="/tin-tuc">Về tin tức</Link>} /></main>;

  return (
    <main>
      <PageHead title={n.title} crumbs={[{ label: "Tin tức", to: "/tin-tuc" }, { label: n.category }]}>
        <div className="row" style={{ marginTop: 12 }}><Badge tone="brand">{n.category}</Badge><span className="muted small">{fmtDate(n.date)}</span><SampleTag /></div>
      </PageHead>
      <div className="container page-body split">
        <article className="ui-card prose">
          {n.body.map((p) => <p key={p}>{p}</p>)}
          <Disclaimer />
        </article>
        <aside className="aside">
          <div className="ui-card stack-sm">
            <Button icon="auto_awesome" onClick={run} loading={busy}>Tóm tắt bằng AI</Button>
            <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(`Giải thích bài: ${n.title}`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về tin này</Link>
          </div>
          {done && (
            <div className="ui-card stack-sm" aria-live="polite">
              <h2>Tóm tắt (mẫu)</h2>
              <p>{n.summary}</p>
              <Disclaimer />
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
