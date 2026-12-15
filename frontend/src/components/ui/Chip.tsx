import type { ButtonHTMLAttributes } from "react";

export default function Chip({ active, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return <button type="button" className={`ui-chip ${active ? "is-active" : ""} ${className}`.trim()} aria-pressed={active} {...rest} />;
}
