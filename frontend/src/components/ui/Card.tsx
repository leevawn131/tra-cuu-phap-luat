import type { HTMLAttributes } from "react";

export default function Card({ interactive, className = "", ...rest }: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return <div className={`ui-card ${interactive ? "ui-card--interactive" : ""} ${className}`.trim()} {...rest} />;
}
