import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import TextField from "../components/ui/TextField";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { fmtDate, matches } from "../lib/format";

export default function DocDetailPage() {
  const { id = "" } = useParams();
  const { hash } = useLocation();
  const { data: doc, loading, error, retry } = useAsync(() => api.getDocumentDetail(id), id);
  const [q, setQ] = useState("");
  const allArticles = useMemo(() => doc?.articles ?? [], [doc]);
  const articles = useMemo(() => allArticles.filter((a) => !q || matches(`${a.title} ${a.units.map((u) => u.text).join(" ")}`, q)), [allArticles, q]);
  const activeAnchor = hash ? decodeURIComponent(hash.slice(1)) : "";

  // Mở đúng điều khoản khi đi từ trích dẫn (#dieu-N)
  useEffect(() => {
    if (!doc || !hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    el?.scrollIntoView({ block: "start" });
    el?.classList.add("is-target");
    return () => { el?.classList.remove("is-target"); };
  }, [doc, hash]);

  if (loading) return <main className="container page-body"><Skeleton height={32} width="60%" /><div style={{ height: 16 }} /><Skeleton height={200} /></main>;
  if (error) return <main className="container page-body"><EmptyState icon="wifi_off" title="Không tải được văn bản" action={<Button onClick={retry}>Thử lại</Button>} /></main>;
  if (!doc) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy văn bản" action={<Link className="ui-btn ui-btn--primary" to="/van-ban">Về danh sách</Link>} /></main>;

  const tone = doc.status === "Còn hiệu lực" ? "ok" : doc.status === "Hết hiệu lực" ? "danger" : "warn";
  const renderTocList = () => (
    <ul className="doc-toc-list">
      {articles.map((a, i) => {
        const showChapter = a.chapter && (i === 0 || articles[i - 1].chapter !== a.chapter);
        const anchorId = `dieu-${a.no}`;
        return (
          <li key={a.no}>
            {showChapter && <div className="doc-toc-chapter">{a.chapter}</div>}
            <a href={`#${anchorId}`} className={`doc-toc-link ${activeAnchor === anchorId ? "is-active" : ""}`}>
              {a.title}
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <main id="doc-top">
      <PageHead
        icon="menu_book"
        title={doc.title}
        crumbs={[{ label: "Văn bản pháp luật", to: "/van-ban" }, { label: doc.kind }]}
        actions={
          <Link className="ui-btn ui-btn--primary" to={`/ai?q=${encodeURIComponent(`Giải thích ${doc.title}`)}`}>
            <Icon name="smart_toy" size={20} /> Hỏi AI về văn bản
          </Link>
        }
      >
        <div className="row" style={{ marginTop: 12 }}>
          <Badge tone={tone}>{doc.status}</Badge><Badge tone="brand">{doc.kind}</Badge>
          {doc.sample ? <Badge tone="neutral">Dữ liệu minh hoạ</Badge> : <Badge tone="ok">Văn bản đã nạp</Badge>}
        </div>
      </PageHead>

      <div className="container page-body split">
        <div className="stack">
          <div className="ui-card stack-sm">
            <h2 style={{ margin: 0 }}>Thông tin chung</h2>
            <dl className="meta-grid">
              <div><dt>Số hiệu</dt><dd>{doc.number}</dd></div>
              {doc.issuer && <div><dt>Cơ quan ban hành</dt><dd>{doc.issuer}</dd></div>}
              {doc.effectiveDate && <div><dt>Hiệu lực từ</dt><dd>{fmtDate(doc.effectiveDate)}</dd></div>}
              <div><dt>Lĩnh vực</dt><dd>{doc.field}</dd></div>
            </dl>
            <p style={{ margin: 0 }}>{doc.summary}</p>
            {doc.note && <p className="notice small" style={{ margin: 0 }}><Icon name="info" size={18} /> {doc.note}</p>}
          </div>

          {allArticles.length > 0 && (
            <details className="ui-card doc-toc-mobile">
              <summary><Icon name="list" size={20} /> Mục lục nhanh ({articles.length} điều)</summary>
              {renderTocList()}
            </details>
          )}

          {doc.articles ? (
            <div className="ui-card stack-sm">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <h2 style={{ margin: 0 }}>Toàn văn ({allArticles.length} điều)</h2>
                {q && <span className="muted small">Đang hiện {articles.length} / {allArticles.length} điều</span>}
              </div>
              <TextField label="Tìm trong văn bản" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: đặt cọc, thời hạn, điều 328" />
              {articles.length === 0 && <p className="muted">Không có điều nào khớp từ khoá.</p>}
              {articles.map((a, i) => {
                const showChapter = a.chapter && (i === 0 || articles[i - 1].chapter !== a.chapter);
                return (
                  <div key={a.no}>
                    {showChapter && <h3 className="chapter-title">{a.chapter}</h3>}
                    <section id={`dieu-${a.no}`} className="article">
                      <h3>{a.title}</h3>
                      {a.units.map((u) => <p key={u.id} id={u.id}>{u.clauseNo ? `${u.clauseNo}. ` : ""}{u.text}</p>)}
                      <Link className="article-ask" to={`/ai?q=${encodeURIComponent(`Giải thích ${a.title} của ${doc.title}`)}`}>
                        <Icon name="smart_toy" size={16} /> Hỏi AI về điều này
                      </Link>
                    </section>
                  </div>
                );
              })}
              {articles.length > 3 && (
                <div className="row" style={{ justifyContent: "flex-end", paddingTop: 8 }}>
                  <a className="ui-btn ui-btn--ghost ui-btn--sm" href="#doc-top"><Icon name="arrow_upward" size={18} /> Lên đầu văn bản</a>
                </div>
              )}
            </div>
          ) : (
            <div className="ui-card stack-sm"><h2 style={{ margin: 0 }}>Mục lục (minh hoạ)</h2><ol>{doc.outline.map((o) => <li key={o}>{o}</li>)}</ol></div>
          )}
        </div>

        <aside className="aside">
          <div className="ui-card stack-sm">
            <Link className="ui-btn ui-btn--primary" to={`/ai?q=${encodeURIComponent(`Giải thích ${doc.title}`)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về văn bản</Link>
            {doc.sourceUrl ? <a className="ui-btn ui-btn--secondary" href={doc.sourceUrl} target="_blank" rel="noreferrer"><Icon name="open_in_new" size={20} /> Nguồn: {doc.sourceName}</a>
              : <a className="ui-btn ui-btn--secondary" href="https://vbpl.vn" target="_blank" rel="noreferrer"><Icon name="open_in_new" size={20} /> Nguồn chính thức</a>}
          </div>

          {allArticles.length > 0 && (
            <nav className="ui-card doc-toc-desktop" aria-label="Mục lục văn bản">
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: "var(--fs-base)" }}>Mục lục</h2>
                <span className="muted small">{articles.length} điều</span>
              </div>
              {renderTocList()}
            </nav>
          )}

          <Disclaimer />
        </aside>
      </div>
    </main>
  );
}
