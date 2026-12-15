import { Link } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";

export default function NotFoundPage() {
  return (
    <main className="container coming-soon">
      <EmptyState icon="travel_explore" title="Không tìm thấy trang" description="Đường dẫn có thể đã thay đổi hoặc không tồn tại. Bạn có thể quay về trang chủ." action={<Link className="ui-btn ui-btn--primary" to="/">Về trang chủ</Link>} />
    </main>
  );
}
