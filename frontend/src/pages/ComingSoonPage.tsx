import { Link } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";

export default function ComingSoonPage() {
  return (
    <main className="container coming-soon">
      <EmptyState
        icon="construction"
        title="Trang đang được xây dựng"
        description="Chức năng này sẽ sớm có mặt. Bạn có thể quay lại trang chủ hoặc dùng thanh tìm kiếm để tiếp tục."
        action={<Link className="ui-btn ui-btn--primary" to="/">Về trang chủ</Link>}
      />
    </main>
  );
}
