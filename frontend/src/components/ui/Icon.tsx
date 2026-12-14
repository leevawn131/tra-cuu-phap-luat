import type { CSSProperties } from "react";

type IconProps = {
  name: string;
  className?: string;
  size?: number;
  filled?: boolean;
  label?: string;
};

/** Icon Material Symbols Rounded. Chỉ truyền `label` khi icon đứng một mình, không có chữ đi kèm. */
export default function Icon({ name, className = "", size, filled, label }: IconProps) {
  const style: CSSProperties = {};
  if (size) style.fontSize = size;
  if (filled) style.fontVariationSettings = '"FILL" 1';
  return (
    <span
      className={`material-symbols-rounded ${className}`.trim()}
      style={style}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {name}
    </span>
  );
}
