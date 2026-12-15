import { useState } from "react";
import { Link } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import EmptyState from "../components/ui/EmptyState";
import TextField from "../components/ui/TextField";
import Icon from "../components/ui/Icon";
import SampleTag from "../components/common/SampleTag";
import { dictionary } from "../data/utilities";
import { matches } from "../lib/format";

export default function DictionaryPage() {
  const [q, setQ] = useState("");
  const list = dictionary.filter((d) => !q || matches(`${d.term} ${d.meaning}`, q));
  return (
    <main>
      <PageHead title="Từ điển pháp lý" desc="Tra nghĩa thuật ngữ pháp lý bằng ngôn ngữ dễ hiểu." crumbs={[{ label: "Tiện ích", to: "/tien-ich" }, { label: "Từ điển pháp lý" }]} />
      <div className="container page-body stack">
        <div className="toolbar"><TextField className="search-field" label="Tìm thuật ngữ" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: đặt cọc" /><SampleTag text="Giải nghĩa mang tính tham khảo" /></div>
        {list.length === 0 ? <EmptyState icon="search_off" title="Không có thuật ngữ phù hợp" description="Thử từ khoá khác hoặc hỏi AI." action={<Link className="ui-btn ui-btn--primary" to={`/ai?q=${encodeURIComponent(q)}`}>Hỏi AI</Link>} /> : (
          <div className="cards cards--2">
            {list.map((d) => (
              <article key={d.term} className="ui-card stack-sm"><h2 style={{ margin: 0, fontSize: 20 }}>{d.term}</h2><p style={{ margin: 0 }}>{d.meaning}</p>
                {d.related && <p className="muted small" style={{ margin: 0 }}><Icon name="menu_book" size={16} /> Tham khảo: {d.related}</p>}
                <Link to={`/ai?q=${encodeURIComponent(`Giải thích ${d.term}`)}`}>Hỏi AI về thuật ngữ này</Link></article>
            ))}
          </div>
        )}
        <Disclaimer />
      </div>
    </main>
  );
}
