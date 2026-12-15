import type { ReactNode } from "react";
import Icon from "./Icon";

export default function EmptyState({ icon = "inbox", title, description, action }: { icon?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="ui-empty" role="status">
      <Icon name={icon} size={40} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
