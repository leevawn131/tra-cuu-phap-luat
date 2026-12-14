export const popularSearches = ["Luật Đất đai", "Hợp đồng thuê nhà", "Bộ luật Lao động"];
export const aiQuestions = ["Rà soát hợp đồng thuê nhà", "Quy định thử việc theo Bộ luật Lao động"];

export type Service = { icon: string; title: string; desc: string; href: string; premium?: boolean };
// Các dịch vụ theo chức năng F1 đến F12.
export const services: Service[] = [
  { icon: "smart_toy", title: "AI pháp luật", desc: "Hỏi đáp có dẫn căn cứ", href: "/ai" },
  { icon: "search", title: "Tra cứu hợp đồng", desc: "Biết mình đang ký điều gì", href: "/lookup" },
  { icon: "description", title: "Hợp đồng mẫu", desc: "Soạn từ mẫu chuẩn", href: "/templates" },
  { icon: "menu_book", title: "Văn bản pháp luật", desc: "Luật, nghị định, thông tư", href: "/documents" },
  { icon: "folder_managed", title: "Hợp đồng của tôi", desc: "Lưu và nhắc hạn", href: "/my-contracts", premium: true },
  { icon: "notifications_active", title: "Cảnh báo luật mới", desc: "Theo hợp đồng của bạn", href: "/notifications", premium: true },
  { icon: "gavel", title: "Hỗ trợ pháp lý", desc: "Hỏi và đặt lịch luật sư", href: "/lawyers" },
  { icon: "apps", title: "Tiện ích", desc: "Phạt nguội và hơn nữa", href: "/utilities" },
];
