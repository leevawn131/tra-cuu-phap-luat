import { useId } from "react";
import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string };

export default function TextArea({ label, hint, error, id, className = "", ...rest }: Props) {
  const auto = useId();
  const fid = id ?? auto;
  const note = error ?? hint;
  return (
    <div className={`ui-field ${error ? "ui-field--error" : ""} ${className}`.trim()}>
      <label htmlFor={fid}>{label}</label>
      <textarea id={fid} aria-invalid={error ? true : undefined} aria-describedby={note ? `${fid}-note` : undefined} {...rest} />
      {note && <span id={`${fid}-note`} className="ui-field__note">{note}</span>}
    </div>
  );
}
