export type NavChild = { label: string; href: string; icon: string; desc: string };
export type NavItem = { label: string; href: string; icon: string; highlight?: boolean; matchPrefixes?: string[]; children?: NavChild[] };

export const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "home" },
  { label: "AI pháp luật", href: "/ai", icon: "smart_toy", highlight: true },
  {
    label: "Văn bản", href: "/van-ban", icon: "menu_book", matchPrefixes: ["/van-ban"],
    children: [
      { label: "Tra cứu tất cả văn bản", href: "/van-ban", icon: "search", desc: "Tìm theo tên, số hiệu, lĩnh vực và hiệu lực" },
      { label: "Luật và Bộ luật", href: "/van-ban/luat", icon: "gavel", desc: "Các luật và bộ luật do Quốc hội ban hành" },
      { label: "Nghị định", href: "/van-ban/nghi-dinh", icon: "description", desc: "Quy định chi tiết thi hành từ Chính phủ" },
      { label: "Thông tư", href: "/van-ban/thong-tu", icon: "article", desc: "Hướng dẫn thực hiện của các bộ, ngành" },
      { label: "Văn bản mới ban hành", href: "/van-ban/moi", icon: "schedule", desc: "Các quy định mới có hiệu lực gần đây" },
    ],
  },
  {
    label: "Hợp đồng", href: "/hop-dong-mau", icon: "folder_managed", matchPrefixes: ["/hop-dong", "/hop-dong-mau", "/hop-dong-cua-toi"],
    children: [
      { label: "Hợp đồng của tôi", href: "/hop-dong-cua-toi", icon: "folder_managed", desc: "Lưu trữ hợp đồng, theo dõi mốc và nhắc hạn" },
      { label: "Hợp đồng mẫu", href: "/hop-dong-mau", icon: "edit_note", desc: "Điền từng bước, có giải thích từng điều khoản" },
      { label: "Tra cứu & rà soát", href: "/hop-dong", icon: "search", desc: "Tìm điều khoản mẫu, tóm tắt hoặc bôi đen để hỏi" },
    ],
  },
  {
    label: "Luật sư", href: "/ho-tro/luat-su", icon: "balance", matchPrefixes: ["/ho-tro"],
    children: [
      { label: "Tìm luật sư", href: "/ho-tro/luat-su", icon: "group", desc: "Chọn luật sư phù hợp theo lĩnh vực và khu vực" },
      { label: "Hỏi & đặt lịch tư vấn", href: "/ho-tro/hoi-luat-su", icon: "chat", desc: "Gửi câu hỏi hoặc đặt lịch hẹn với luật sư" },
      { label: "Lịch tư vấn của tôi", href: "/ho-tro/lich-tu-van", icon: "event", desc: "Theo dõi phản hồi và lịch hẹn đã đặt" },
      { label: "Dành cho luật sư", href: "/ho-tro/danh-cho-luat-su", icon: "badge", desc: "Đăng ký và quản lý hồ sơ hành nghề" },
    ],
  },
  {
    label: "Tiện ích", href: "/tien-ich", icon: "apps", matchPrefixes: ["/tien-ich", "/tin-tuc", "/gioi-thieu"],
    children: [
      { label: "Trung tâm tiện ích", href: "/tien-ich", icon: "apps", desc: "Các công cụ tra cứu và tính toán nhanh" },
      { label: "Tra cứu phạt nguội", href: "/tien-ich/phat-nguoi", icon: "photo_camera", desc: "Kiểm tra vi phạm qua biển số phương tiện" },
      { label: "Mức phạt giao thông", href: "/tien-ich/muc-phat", icon: "traffic", desc: "Tra mức phạt theo loại xe và hành vi" },
      { label: "Tính thời hiệu", href: "/tien-ich/thoi-hieu", icon: "hourglass_top", desc: "Tính nhanh mốc hết thời hiệu pháp lý" },
      { label: "Từ điển pháp lý", href: "/tien-ich/tu-dien", icon: "menu_book", desc: "Giải nghĩa thuật ngữ luật bằng lời thường" },
      { label: "Tin tức pháp luật", href: "/tin-tuc", icon: "newspaper", desc: "Cập nhật điểm mới và hướng dẫn thực tế" },
      { label: "Giới thiệu VNeLaw", href: "/gioi-thieu", icon: "info", desc: "Tìm hiểu sứ mệnh và cách hoạt động" },
    ],
  },
];
