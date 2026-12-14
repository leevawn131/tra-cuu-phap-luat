export type NavChild = { label: string; href: string };
export type NavItem = { label: string; href: string; children?: NavChild[] };

// Bản thảo menu theo CLAUDE.md mục 6. Route mới chưa có trang sẽ hiện trang "đang xây dựng".
export const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Tra cứu hợp đồng", href: "/hop-dong" },
  { label: "Hợp đồng mẫu", href: "/hop-dong-mau" },
  {
    label: "Văn bản pháp luật", href: "/van-ban",
    children: [
      { label: "Tra cứu văn bản", href: "/van-ban" },
      { label: "Luật và Bộ luật", href: "/van-ban/luat" },
      { label: "Nghị định", href: "/van-ban/nghi-dinh" },
      { label: "Thông tư", href: "/van-ban/thong-tu" },
      { label: "Văn bản mới ban hành", href: "/van-ban/moi" },
    ],
  },
  { label: "AI pháp luật", href: "/ai" },
  {
    label: "Hỗ trợ pháp lý", href: "/ho-tro",
    children: [
      { label: "Hỏi luật sư", href: "/ho-tro/hoi-luat-su" },
      { label: "Tìm luật sư", href: "/ho-tro/luat-su" },
      { label: "Lịch tư vấn của tôi", href: "/ho-tro/lich-tu-van" },
      { label: "Dành cho luật sư", href: "/ho-tro/danh-cho-luat-su" },
    ],
  },
  { label: "Tin tức", href: "/tin-tuc" },
  {
    label: "Tiện ích", href: "/tien-ich",
    children: [
      { label: "Tra cứu phạt nguội", href: "/tien-ich/phat-nguoi" },
      { label: "Tính mức phạt giao thông", href: "/tien-ich/muc-phat" },
      { label: "Tính thời hiệu", href: "/tien-ich/thoi-hieu" },
      { label: "Từ điển pháp lý", href: "/tien-ich/tu-dien" },
    ],
  },
  { label: "Giới thiệu", href: "/gioi-thieu" },
];
