import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./ui/Icon";

const scopes = [
  { value: "/van-ban", label: "Văn bản pháp luật" },
  { value: "/hop-dong", label: "Hợp đồng" },
  { value: "/ai", label: "Hỏi AI" },
];

export default function SearchBar() {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState(scopes[0].value);
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `${scope}?q=${encodeURIComponent(term)}` : scope);
  };

  return (
    <form className="sb" role="search" onSubmit={submit}>
      <label className="sb-scope">
        <span className="sr-only">Phạm vi tìm kiếm</span>
        <select value={scope} onChange={(e) => setScope(e.target.value)}>
          {scopes.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Icon name="expand_more" size={20} />
      </label>
      <label className="sb-input">
        <span className="sr-only">Từ khoá tìm kiếm</span>
        <Icon name="search" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nhập từ khoá, số hiệu văn bản hoặc câu hỏi pháp luật" />
      </label>
      <button className="ui-btn ui-btn--primary sb-submit" type="submit">Tìm kiếm</button>
    </form>
  );
}
