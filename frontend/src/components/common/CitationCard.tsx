import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import type { Citation } from "../../types";
import { docById } from "../../data/documents";

/** Thẻ trích dẫn: bấm mở đúng điều khoản trong văn bản đã nạp; có liên kết tới nguồn gốc để tự kiểm chứng. */
export default function CitationCard({ c, index }: { c: Citation; index?: number }) {
  const doc = docById(c.docId);
  return (
    <div className="citation-wrap">
      <Link className="citation" to={c.url ?? `/van-ban/xem/${c.docId}`} title="Mở đúng điều khoản để kiểm chứng">
        {index !== undefined ? <span className="cite-no" aria-hidden="true">{index}</span> : <Icon name="menu_book" size={20} />}
        <span className="cite-text">
          <strong>{c.label}</strong>
          {c.note && <small>{c.note}</small>}
          {c.excerpt ? <small className="cite-excerpt">“{c.excerpt.slice(0, 180)}{c.excerpt.length > 180 ? "…" : ""}”</small> : doc && <small>Số hiệu {doc.number}</small>}
        </span>
        <Icon name="open_in_new" size={18} />
      </Link>
      {c.sourceUrl && <a className="small cite-source" href={c.sourceUrl} target="_blank" rel="noreferrer">Nguồn gốc văn bản</a>}
    </div>
  );
}
