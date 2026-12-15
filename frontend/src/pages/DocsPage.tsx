import { Link } from "react-router-dom";
import Icon from "../components/ui/Icon";
import { useState } from "react";
import PageHead from "../components/common/PageHead";
import AsyncView from "../components/common/AsyncView";
import DocCard from "../components/common/DocCard";
import TextField from "../components/ui/TextField";
import SelectField from "../components/ui/SelectField";
import Button from "../components/ui/Button";
import { useAsync } from "../hooks/useAsync";
import { useQueryParam } from "../hooks/useQueryParam";
import { api } from "../api";
import { docFields, docYears } from "../data/documents";
import type { DocKind } from "../types";

export type DocsMode = "all" | "luat" | "nghi-dinh" | "thong-tu" | "moi";

const modes: Record<DocsMode, { title: string; desc: string; kinds?: DocKind[]; onlyNew?: boolean; crumb?: string }> = {
  all: { title: "Tra cứu văn bản pháp luật", desc: "Tìm luật, nghị định, thông tư và xem tình trạng hiệu lực." },
  luat: { title: "Luật và Bộ luật", desc: "Các luật và bộ luật do Quốc hội ban hành.", kinds: ["Luật", "Bộ luật"], crumb: "Luật và Bộ luật" },
  "nghi-dinh": { title: "Nghị định", desc: "Văn bản của Chính phủ hướng dẫn thi hành luật.", kinds: ["Nghị định"], crumb: "Nghị định" },
  "thong-tu": { title: "Thông tư", desc: "Văn bản hướng dẫn của các bộ, cơ quan ngang bộ.", kinds: ["Thông tư"], crumb: "Thông tư" },
  moi: { title: "Văn bản mới ban hành", desc: "Các văn bản mới có hiệu lực gần đây.", onlyNew: true, crumb: "Văn bản mới ban hành" },
};

export default function DocsPage({ mode }: { mode: DocsMode }) {
  const m = modes[mode];
  const [q, setQ] = useQueryParam("q");
  const [field, setField] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("");
  const key = JSON.stringify({ mode, q, field, year, status });
  const { data, loading, error, retry } = useAsync(() => api.searchDocuments({ q, kinds: m.kinds, onlyNew: m.onlyNew, field, year, status }), key);

  const reset = () => { setQ(""); setField(""); setYear(""); setStatus(""); };
  const hasFilter = !!(q || field || year || status);

  return (
    <main>
      <PageHead title={m.title} desc={m.desc} crumbs={mode === "all" ? [{ label: "Văn bản pháp luật" }] : [{ label: "Văn bản pháp luật", to: "/van-ban" }, { label: m.crumb ?? "" }]} />
      <div className="container page-body">
        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <TextField className="search-field" label="Từ khoá hoặc số hiệu" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: đất đai, lao động, 45/2019" />
          <SelectField label="Lĩnh vực" value={field} onChange={(e) => setField(e.target.value)} placeholder="Tất cả" options={docFields.map((f) => ({ value: f, label: f }))} />
          <SelectField label="Năm ban hành" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Tất cả" options={docYears.map((y) => ({ value: String(y), label: String(y) }))} />
          <SelectField label="Hiệu lực" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Tất cả" options={["Còn hiệu lực", "Hết hiệu lực", "Chưa có hiệu lực"].map((s) => ({ value: s, label: s }))} />
          {hasFilter && <Button variant="ghost" icon="filter_alt_off" onClick={reset}>Xoá lọc</Button>}
        </form>
        <div className="results-head">
          <h2>{loading ? "Đang tìm..." : `${data?.length ?? 0} văn bản`}</h2>
          <span className="muted small">Một số văn bản là dữ liệu minh hoạ, đã có nhãn. Hãy đối chiếu nguồn chính thức.</span>
        </div>
        <AsyncView loading={loading} error={error} data={data} retry={retry} empty={{ title: "Không tìm thấy văn bản phù hợp", description: "Kho văn bản đang nạp dần nên có thể chưa có nội dung này. Thử bỏ bớt bộ lọc, dùng từ khoá khác, hoặc hỏi trợ lý AI.", action: q ? <Link className="ui-btn ui-btn--secondary" to={`/ai?q=${encodeURIComponent(q)}`}><Icon name="smart_toy" size={20} /> Hỏi AI về &ldquo;{q}&rdquo;</Link> : undefined }}>
          {(items) => <div className="list">{items.map((d) => <DocCard key={d.id} doc={d} />)}</div>}
        </AsyncView>
      </div>
    </main>
  );
}
