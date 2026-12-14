import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { fmtDate } from "../lib/format";

export default function DocDetailPage() {
  const { id = "" } = useParams();
  const { data: doc, loading, error, retry } = useAsync(() => api.getDocument(id), id);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState(false);

  const runSummary = () => {
    setSummarizing(true);
    setTimeout(() => { setSummarizing(false); setSummary(true); }, 900);
  };

  if (loading) return <main className="container page-body"><Skeleton height={32} width="60%" /><div style={{ height: 16 }} /><Skeleton height={200} /></main>;
  if (error) return <main className="container page-body"><EmptyState icon="wifi_off" title="Không tải được văn bản" action={<Button onClick={retry}>Thử lại</Button>} /></main>;
  if (!doc) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy văn bản" action={<Link className="ui-btn ui-btn--primary" to="/van-ban">Về danh sách</Link>} /></main>;

  const tone = doc.status === "Còn hiệu lực" ? "ok" : doc.status === "Hết hiệu lực" ? "danger" : "warn";
  return (
    <main>
      <PageHead title={doc.title} crumbs={[{ label: "Văn bản pháp luật", to: "/van-ban" }, { label: doc.kind }]}>
        <div className="row" style={{ marginTop: 12 }}>
          <Badge tone={tone}>{doc.status}</Badge><Badge tone="brand">{doc.kind}</Badge>
          {doc.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}
        </div>
      </PageHead>
      <div className="container page-body split">
        <div className="stack">
          <div className="ui-card stack-sm">
            <h2>Thông tin chung</h2>
            <dl className="meta-grid">
              <div><dt>Số hiệu</dt><dd>{doc.number}</dd></div>
              <div><dt>Cơ quan ban hành</dt><dd>{doc.issuer}</dd></div>
              <div><dt>Năm</dt><dd>{doc.year}</dd></div>
              <div><dt>Hiệu lực từ</dt><dd>{fmtDate(doc.effectiveDate)}</dd></div>
              <div><dt>Lĩnh vực</dt><dd>{doc.field}</dd></div>
            </dl>
            <p>{doc.summary}</p>
            {!doc.sample && <p className="muted small">Trang này chỉ nêu thông tin tham khảo. Toàn văn và các sửa đổi, bổ sung mới nhất xem tại nguồn chính thức.</p>}
          </div>
          <div className="ui-card stack-sm">
            <h2>Mục lục (minh hoạ)</h2>
            <ol>{doc.outline.map((o) => <li key={o}>{o}</li>)}</ol>
          </div>
          {(summarizing || summary) && (
            <div className="ui-card stack-sm" aria-live="polite">
              <h2><Icon name="auto_awesome" /> Tóm tắt bằng AI (mẫu)</h2>
              {summarizing ? <><Skeleton height={14} /><Skeleton width="85%" height={14} /><Skeleton width="60%" height={14} /></> : (
                <>
                  <p>{doc.summary}</p>
                  <p className="muted">Điểm chính: phạm vi áp dụng, quyền và nghĩa vụ của các bên, trình tự thủ tục và xử lý vi phạm. Đây là bản tóm tắt mẫu, hãy đọc toàn văn để nắm đầy đủ.</p>
                </>
              )}
              <Disclaimer />
            </div>
          )}
        </div>
        <aside className="aside">
          <div className="ui-card stack-sm">
            <Button icon="summarize" onClick={runSummary} loading={summarizing}>Tóm tắt</Button>
            <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(`Giải thích ${doc.title}`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI</Link>
            <a className="ui-btn ui-btn--ghost" href="https://vbpl.vn" target="_blank" rel="noreferrer"><Icon name="open_in_new" size={20} /> Nguồn chính thức</a>
          </div>
          <Disclaimer />
        </aside>
      </div>
    </main>
  );
}
