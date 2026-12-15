import { Link, useParams } from "react-router-dom";
import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";
import Badge from "../components/ui/Badge";
import Icon from "../components/ui/Icon";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import { useAsync } from "../hooks/useAsync";
import { api } from "../api";
import { ME_ID, profileToLawyer } from "../lib/lawyers";
import { useApp } from "../state/context";

export default function LawyerProfilePage() {
  const { id = "" } = useParams();
  const app = useApp();
  const { data, loading, error, retry } = useAsync(() => api.getLawyer(id), id);
  const l = id === ME_ID ? profileToLawyer(app.lawyerProfile) ?? undefined : data;

  if (loading && id !== ME_ID) return <main className="container page-body"><Skeleton height={32} width="50%" /><div style={{ height: 16 }} /><Skeleton height={200} /></main>;
  if (error) return <main className="container page-body"><EmptyState icon="wifi_off" title="Không tải được hồ sơ" action={<Button onClick={retry}>Thử lại</Button>} /></main>;
  if (!l) return <main className="container page-body"><EmptyState icon="search_off" title="Không tìm thấy hồ sơ luật sư" action={<Link className="ui-btn ui-btn--primary" to="/ho-tro/luat-su">Về danh sách</Link>} /></main>;
  return (
    <main>
      <PageHead title={l.name} crumbs={[{ label: "Tìm luật sư", to: "/ho-tro/luat-su" }, { label: "Hồ sơ" }]}>
        <div className="row" style={{ marginTop: 12 }}>{l.ad && <Badge tone="warn">Quảng cáo</Badge>}{l.sample && <Badge tone="neutral">Dữ liệu minh hoạ</Badge>}{l.fields.map((f) => <Badge key={f} tone="brand">{f}</Badge>)}</div>
      </PageHead>
      <div className="container page-body split">
        <div className="ui-card stack">
          <div className="lawyer-top"><span className="lawyer-avatar"><Icon name="person" size={32} /></span><div><strong>{l.name}</strong><div className="muted small">{l.area}</div></div></div>
          <p style={{ margin: 0 }}>{l.bio}</p>
          <dl className="meta-grid">
            <div><dt>Kinh nghiệm</dt><dd>{l.years} năm</dd></div>
            <div><dt>Khu vực</dt><dd>{l.area}</dd></div>
            <div><dt>Đánh giá</dt><dd>{l.reviews ? <><Icon name="star" size={16} filled /> {l.rating} ({l.reviews} lượt)</> : "Chưa có"}</dd></div>
          </dl>
          <p className="muted small" style={{ margin: 0 }}>Phí tư vấn tính riêng theo từng vụ việc, luật sư sẽ báo trước khi bắt đầu.</p>
          <Disclaimer />
        </div>
        <aside className="aside"><div className="ui-card stack-sm">
          <Link className="ui-btn ui-btn--primary" to={`/ho-tro/hoi-luat-su?lawyer=${l.id}&mode=question`}><Icon name="edit_note" size={20} /> Gửi câu hỏi</Link>
          <Link className="ui-btn ui-btn--secondary" to={`/ho-tro/hoi-luat-su?lawyer=${l.id}&mode=booking`}><Icon name="event" size={20} /> Đặt lịch tư vấn</Link>
        </div></aside>
      </div>
    </main>
  );
}
