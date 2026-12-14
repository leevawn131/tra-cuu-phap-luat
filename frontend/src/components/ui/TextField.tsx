import { useId } from "react";
import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string };

export default function TextField({ label, hint, error, id, className = "", ...rest }: Props) {
  const auto = useId();
  const fid = id ?? auto;
  const note = error ?? hint;
  return (
    <div className={`ui-field ${error ? "ui-field--error" : ""} ${className}`.trim()}>
      <label htmlFor={fid}>{label}</label>
      <input id={fid} aria-invalid={error ? true : undefined} aria-describedby={note ? `${fid}-note` : undefined} {...rest} />
      {note && <span id={`${fid}-note`} className="ui-field__note">{note}</span>}
    </div>
  );
}
