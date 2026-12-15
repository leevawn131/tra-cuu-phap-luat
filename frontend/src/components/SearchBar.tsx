import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "./ui/Icon";
import { aiQuestions, popularSearches, popularTemplateSearches } from "../data/homeData";

type SearchModeId = "ai" | "docs" | "templates";

const MODES: { id: SearchModeId; scope: string; label: string; icon: string; placeholder: string; btn: string }[] = [
  {
    id: "ai",
    scope: "/ai",
    label: "Hỏi AI pháp luật",
    icon: "smart_toy",
    placeholder: "Ví dụ: Tiền cọc thuê nhà có được trả lại nếu chấm dứt trước hạn?",
    btn: "Hỏi AI ngay",
  },
  {
    id: "docs",
    scope: "/van-ban",
    label: "Tra cứu văn bản",
    icon: "menu_book",
    placeholder: "Nhập tên văn bản, số hiệu (45/2019/QH14) hoặc từ khoá...",
    btn: "Tìm văn bản",
  },
  {
    id: "templates",
    scope: "/hop-dong-mau",
    label: "Hợp đồng mẫu",
    icon: "description",
    placeholder: "Ví dụ: thuê nhà, đặt cọc, thử việc, vay tiền...",
    btn: "Tìm mẫu",
  },
];

export default function SearchBar() {
  const [q, setQ] = useState("");
  const [modeId, setModeId] = useState<SearchModeId>("ai");
  const navigate = useNavigate();
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `${mode.scope}?q=${encodeURIComponent(term)}` : mode.scope);
  };

  const suggestions = modeId === "ai"
    ? aiQuestions.map((label) => ({ label, to: `/ai?q=${encodeURIComponent(label)}` }))
    : modeId === "docs"
      ? popularSearches.map((label) => ({ label, to: `/van-ban?q=${encodeURIComponent(label)}` }))
      : popularTemplateSearches.map((label) => ({ label, to: `/hop-dong-mau?q=${encodeURIComponent(label)}` }));

  return (
    <div className="sb-wrap">
      <div className="sb-modes" role="tablist" aria-label="Chế độ tìm kiếm">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={modeId === m.id}
            className={`sb-mode ${modeId === m.id ? "is-active" : ""}`}
            onClick={() => setModeId(m.id)}
          >
            <Icon name={m.icon} size={18} />
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      <form className="sb" role="search" onSubmit={submit}>
        <label className="sb-input">
          <span className="sr-only">Từ khoá hoặc câu hỏi tìm kiếm</span>
          <Icon name={modeId === "ai" ? "smart_toy" : "search"} size={22} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={mode.placeholder}
          />
        </label>
        <button className="ui-btn ui-btn--primary sb-submit" type="submit">
          {mode.btn}
        </button>
      </form>

      <div className="chips">
        <span>{modeId === "ai" ? "Gợi ý hỏi nhanh:" : modeId === "docs" ? "Tìm nhiều:" : "Mẫu phổ biến:"}</span>
        {suggestions.map((s) => (
          <Link key={s.label} to={s.to}>{s.label}</Link>
        ))}
      </div>
    </div>
  );
}
