import type { CSSProperties } from "react";

export default function Skeleton({ width = "100%", height = 16, radius = 8 }: { width?: string | number; height?: string | number; radius?: number }) {
  const style: CSSProperties = { width, height, borderRadius: radius };
  return <span className="ui-skeleton" style={style} aria-hidden="true" />;
}
