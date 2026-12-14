import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import type { Citation } from "../../types";
import { docById } from "../../data/documents";

export default function CitationCard({ c }: { c: Citation }) {
  const doc = docById(c.docId);
  return (
    <Link className="citation" to={`/van-ban/xem/${c.docId}`} title="Mở văn bản để kiểm chứng">
      <Icon name="menu_book" size={20} />
      <span>
        <strong>{c.label}</strong>
        {c.note && <small>{c.note}</small>}
        {doc && <small>Số hiệu {doc.number}</small>}
      </span>
      <Icon name="open_in_new" size={18} />
    </Link>
  );
}
