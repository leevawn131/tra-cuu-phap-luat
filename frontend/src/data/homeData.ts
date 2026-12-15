export type AccentTone = "emerald" | "blue" | "navy" | "amber";

export type QuickTask = {
  icon: string;
  title: string;
  desc: string;
  href: string;
  tag: string;
  tone: AccentTone;
};

export type Service = {
  icon: string;
  title: string;
  desc: string;
  href: string;
  note: string;
  tone: AccentTone;
  premium?: boolean;
};

export const popularSearches = ["Luật Đất đai", "Bộ luật Dân sự 2015", "Bộ luật Lao động 2019", "Luật Nhà ở 2023"];

export const popularTemplateSearches = ["Hợp đồng thuê nhà", "Hợp đồng lao động", "Hợp đồng đặt cọc", "Hợp đồng dịch vụ"];

export const aiQuestions = [
  "Rà soát hợp đồng thuê nhà",
  "Điểm mới Luật Đất đai về cấp sổ đỏ",
  "Quy định thử việc theo Bộ luật Lao động",
];

export const trustPoints = [
  { icon: "link", text: "Luôn có nguồn trích dẫn để tự kiểm chứng" },
  { icon: "lock", text: "Bảo mật thông tin hợp đồng của bạn" },
  { icon: "schedule", text: "Hỗ trợ mọi lúc, mọi nơi" },
];

export const quickTasks: QuickTask[] = [
  { icon: "smart_toy", title: "Hỏi AI pháp luật", href: "/ai", tag: "Phổ biến", tone: "emerald",
    desc: "Đặt câu hỏi bằng lời thường, nhận giải đáp kèm căn cứ điều luật cụ thể." },
  { icon: "summarize", title: "Tóm tắt & lọc rủi ro", href: "/ai?tab=summary", tag: "Nhanh", tone: "blue",
    desc: "Dán nội dung hoặc tải PDF, Word, ảnh chụp hợp đồng để phát hiện điều khoản cần lưu ý." },
  { icon: "menu_book", title: "Tra cứu văn bản", href: "/van-ban", tag: "Miễn phí", tone: "navy",
    desc: "Tìm Luật, Nghị định, Thông tư theo tên, số hiệu, lĩnh vực và tình trạng hiệu lực." },
  { icon: "edit_note", title: "Soạn hợp đồng mẫu", href: "/hop-dong-mau", tag: "Từng bước", tone: "amber",
    desc: "Điền thông tin theo mẫu chuẩn, có giải thích ý nghĩa từng điều khoản trước khi lưu." },
];

export const services: Service[] = [
  { icon: "folder_managed", title: "Hợp đồng của tôi", href: "/hop-dong-cua-toi", note: "Gói Premium", premium: true, tone: "emerald",
    desc: "Lưu trữ tập trung, theo dõi dòng thời gian các mốc và nhận nhắc khi sắp đến hạn." },
  { icon: "notifications_active", title: "Cảnh báo luật mới", href: "/thong-bao", note: "Gói Premium", premium: true, tone: "amber",
    desc: "Tự động báo khi có văn bản pháp luật mới có thể ảnh hưởng đến hợp đồng đang lưu." },
  { icon: "gavel", title: "Kết nối luật sư", href: "/ho-tro/luat-su", note: "Phí tư vấn riêng", tone: "navy",
    desc: "Tìm luật sư theo lĩnh vực và khu vực, gửi câu hỏi kèm tóm tắt hoặc đặt lịch hẹn." },
  { icon: "apps", title: "Tiện ích pháp lý", href: "/tien-ich", note: "Miễn phí", tone: "blue",
    desc: "Tra cứu phạt nguội, mức phạt giao thông, tính thời hiệu và từ điển pháp lý dễ hiểu." },
];
