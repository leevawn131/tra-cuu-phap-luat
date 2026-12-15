// Menu theo CLAUDE.md mục 6 (bản thảo). href là đường dẫn expo-router của mobile.
export type NavChild = { label: string; href: string };
export type NavItem = { label: string; href?: string; icon: string; children?: NavChild[] };

export const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "home" },
  { label: "Tra cứu hợp đồng", href: "/lookup", icon: "search" },
  { label: "Hợp đồng mẫu", href: "/templates", icon: "description" },
  {
    label: "Văn bản pháp luật", icon: "menu_book",
    children: [
      { label: "Tra cứu văn bản", href: "/documents" },
      { label: "Luật và Bộ luật", href: "/documents?mode=luat" },
      { label: "Nghị định", href: "/documents?mode=nghi-dinh" },
      { label: "Thông tư", href: "/documents?mode=thong-tu" },
      { label: "Văn bản mới ban hành", href: "/documents?mode=moi" },
    ],
  },
  { label: "AI pháp luật", href: "/ai", icon: "smart_toy" },
  {
    label: "Hỗ trợ pháp lý", icon: "gavel",
    children: [
      { label: "Hỏi luật sư", href: "/lawyers/ask" },
      { label: "Tìm luật sư", href: "/lawyers" },
      { label: "Lịch tư vấn của tôi", href: "/lawyers/consultations" },
      { label: "Dành cho luật sư", href: "/lawyers/portal" },
    ],
  },
  { label: "Tin tức", href: "/news", icon: "newspaper" },
  {
    label: "Tiện ích", icon: "apps",
    children: [
      { label: "Tra cứu phạt nguội", href: "/utilities/plate" },
      { label: "Tính mức phạt giao thông", href: "/utilities/fine" },
      { label: "Tính thời hiệu", href: "/utilities/deadline" },
      { label: "Từ điển pháp lý", href: "/utilities/dictionary" },
    ],
  },
  { label: "Giới thiệu", href: "/about", icon: "info" },
];
