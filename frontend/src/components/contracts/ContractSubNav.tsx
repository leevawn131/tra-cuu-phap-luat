import { Link } from "react-router-dom";
import Icon from "../ui/Icon";

type ContractTab = "mine" | "templates" | "lookup";

const ITEMS: { id: ContractTab; to: string; label: string; icon: string }[] = [
  { id: "mine", to: "/hop-dong-cua-toi", label: "Hợp đồng của tôi", icon: "folder_managed" },
  { id: "templates", to: "/hop-dong-mau", label: "Hợp đồng mẫu", icon: "edit_note" },
  { id: "lookup", to: "/hop-dong", label: "Tra cứu & rà soát", icon: "search" },
];

export default function ContractSubNav({ active }: { active: ContractTab }) {
  return (
    <nav className="subnav" aria-label="Phân hệ hợp đồng">
      {ITEMS.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className={`subnav-item ${active === item.id ? "is-active" : ""}`}
          aria-current={active === item.id ? "page" : undefined}
        >
          <Icon name={item.icon} size={18} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
