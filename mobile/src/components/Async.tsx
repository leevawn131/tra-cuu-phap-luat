import type { ReactNode } from "react";
import { Empty, ErrorState, Loading } from "./ui";

export default function Async<T>({ loading, error, data, retry, empty, children }: {
  loading: boolean; error: boolean; data: T[] | undefined; retry: () => void; empty: { title: string; desc?: string }; children: (items: T[]) => ReactNode;
}) {
  if (loading) return <Loading />;
  if (error) return <ErrorState onRetry={retry} />;
  if (!data || data.length === 0) return <Empty icon="search_off" title={empty.title} desc={empty.desc} />;
  return <>{children(data)}</>;
}
