export type Service = {
  icon: string; title: string; desc: string; href: string;
  note: string; premium?: boolean;
};

export const popularSearches = ["Luật Đất đai", "Hợp đồng thuê nhà", "Mức phạt nồng độ cồn", "Bộ luật Lao động"];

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

// Các dịch vụ theo chức năng F1 đến F12 (CLAUDE.md mục 4 và 6).
export const services: Service[] = [
  { icon: "smart_toy", title: "AI pháp luật", href: "/ai", note: "Hỏi đáp có dẫn căn cứ",
    desc: "Hỏi pháp luật bằng lời thường, tóm tắt hợp đồng và giải thích điều khoản." },
  { icon: "search", title: "Tra cứu hợp đồng", href: "/hop-dong", note: "Miễn phí",
    desc: "Tra cứu và rà soát hợp đồng, biết mình đang ký điều gì." },
  { icon: "description", title: "Hợp đồng mẫu", href: "/hop-dong-mau", note: "Xem và điền thử miễn phí",
    desc: "Soạn hợp đồng từ mẫu chuẩn, có giải thích từng điều khoản." },
  { icon: "menu_book", title: "Văn bản pháp luật", href: "/van-ban", note: "Miễn phí",
    desc: "Tra cứu luật, nghị định, thông tư và tình trạng hiệu lực." },
  { icon: "folder_managed", title: "Hợp đồng của tôi", href: "/hop-dong-cua-toi", note: "Gói Premium", premium: true,
    desc: "Lưu hợp đồng một nơi và nhận nhắc khi sắp đến hạn." },
  { icon: "notifications_active", title: "Cảnh báo luật mới", href: "/thong-bao", note: "Gói Premium", premium: true,
    desc: "Được báo khi văn bản mới ảnh hưởng đến hợp đồng bạn đang có." },
  { icon: "gavel", title: "Hỗ trợ pháp lý", href: "/ho-tro", note: "Phí tư vấn tính riêng",
    desc: "Kết nối luật sư theo lĩnh vực và khu vực, đặt lịch tư vấn." },
  { icon: "apps", title: "Tiện ích", href: "/tien-ich", note: "Miễn phí",
    desc: "Tra cứu phạt nguội và các công cụ nhỏ tiện dụng khác." },
];

// Dữ liệu minh hoạ. Thay bằng API sau này.
export type HomeDoc = { no: string; title: string; desc: string; issuer: string; effective: string };
export const homeDocs: HomeDoc[] = [
  { no: "Số: 00/0000/NĐ-CP", title: "Nghị định quy định chi tiết thi hành luật", issuer: "Chính phủ", effective: "Hôm nay",
    desc: "Nội dung mô tả ngắn của văn bản, thay bằng dữ liệu thật từ API." },
  { no: "Số: 00/0000/TT-BTP", title: "Thông tư hướng dẫn biểu mẫu hồ sơ", issuer: "Bộ Tư pháp", effective: "01/11/2026",
    desc: "Nội dung mô tả ngắn của văn bản, thay bằng dữ liệu thật từ API." },
  { no: "Số: 00/NQ-CP", title: "Nghị quyết về nhiệm vụ, giải pháp trọng tâm", issuer: "Chính phủ", effective: "Toàn quốc",
    desc: "Nội dung mô tả ngắn của văn bản, thay bằng dữ liệu thật từ API." },
];
