import { useId } from "react";
import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { value: string; label: string }[]; placeholder?: string };

export default function SelectField({ label, options, placeholder, id, className = "", ...rest }: Props) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={`ui-field ${className}`.trim()}>
      <label htmlFor={fid}>{label}</label>
      <select id={fid} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
