import { useState } from "react";
import PageHead from "../components/common/PageHead";
import AsyncView from "../components/common/AsyncView";
import NewsCard from "../components/common/NewsCard";
import SampleTag from "../components/common/SampleTag";
import Chip from "../components/ui/Chip";
import TextField from "../components/ui/TextField";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { newsCategories } from "../data/news";

export default function NewsPage() {
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const { data, loading, error, retry } = useAsync(() => api.listNews(cat, q), `${cat}|${q}`);
  return (
    <main>
      <PageHead title="Tin tức pháp luật" desc="Tin mới, hướng dẫn và giải đáp pháp lý dễ hiểu." crumbs={[{ label: "Tin tức" }]} />
      <div className="container page-body">
        <div className="toolbar">
          <TextField className="search-field" label="Tìm trong tin tức" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nhập từ khoá" />
          <div className="chips-row" role="group" aria-label="Chuyên mục">
            <Chip active={cat === ""} onClick={() => setCat("")}>Tất cả</Chip>
            {newsCategories.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
          </div>
        </div>
        <div className="results-head"><h2>Bài viết</h2><SampleTag /></div>
        <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Chưa có bài phù hợp", description: "Thử chọn chuyên mục khác." }}>
          {(items) => (
            <div className="list">
              <NewsCard item={items[0]} featured />
              <div className="cards cards--2">{items.slice(1).map((n) => <NewsCard key={n.id} item={n} />)}</div>
            </div>
          )}
        </AsyncView>
      </div>
    </main>
  );
}
