import type { ReactNode } from "react";
import Skeleton from "../ui/Skeleton";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";

type Props<T> = {
  loading: boolean;
  error: boolean;
  data: T[] | undefined;
  retry: () => void;
  empty: { title: string; description?: string; action?: ReactNode };
  rows?: number;
  children: (items: T[]) => ReactNode;
};

export default function AsyncView<T>({ loading, error, data, retry, empty, rows = 4, children }: Props<T>) {
  if (loading) {
    return (
      <div className="skeleton-list" aria-busy="true" aria-label="Đang tải">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="ui-card"><Skeleton width="40%" height={14} /><div style={{ height: 8 }} /><Skeleton height={20} /><div style={{ height: 8 }} /><Skeleton width="80%" height={14} /></div>
        ))}
      </div>
    );
  }
  if (error) {
    return <EmptyState icon="wifi_off" title="Không tải được dữ liệu" description="Vui lòng kiểm tra kết nối mạng rồi thử lại." action={<Button onClick={retry} icon="refresh">Thử lại</Button>} />;
  }
  if (!data || data.length === 0) return <EmptyState icon="search_off" title={empty.title} description={empty.description} action={empty.action} />;
  return <>{children(data)}</>;
}
