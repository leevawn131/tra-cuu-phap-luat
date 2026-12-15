import type { Lawyer } from "../types";

// Dữ liệu minh hoạ: tên, đánh giá và hồ sơ đều giả, không phải người thật.
export const lawyerFields = ["Dân sự", "Lao động", "Đất đai", "Doanh nghiệp", "Hôn nhân – Gia đình", "Giao thông"];
export const lawyerAreas = ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Nghệ An", "Cần Thơ"];

export const lawyers: Lawyer[] = [
  { id: "ls-a", name: "Luật sư Nguyễn Văn A (minh hoạ)", fields: ["Dân sự", "Đất đai"], area: "Hà Nội", years: 12, rating: 4.8, reviews: 126, ad: true, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn hợp đồng dân sự, giao dịch nhà đất và giải quyết tranh chấp." },
  { id: "ls-b", name: "Luật sư Trần Thị B (minh hoạ)", fields: ["Lao động"], area: "TP. Hồ Chí Minh", years: 9, rating: 4.7, reviews: 84, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn hợp đồng lao động, kỷ luật và chấm dứt hợp đồng lao động." },
  { id: "ls-c", name: "Luật sư Lê Văn C (minh hoạ)", fields: ["Doanh nghiệp", "Dân sự"], area: "Đà Nẵng", years: 15, rating: 4.9, reviews: 203, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn thành lập doanh nghiệp, hợp đồng thương mại và hợp tác kinh doanh." },
  { id: "ls-d", name: "Luật sư Phạm Thị D (minh hoạ)", fields: ["Hôn nhân – Gia đình"], area: "Hà Nội", years: 7, rating: 4.6, reviews: 58, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn các vấn đề hôn nhân, cấp dưỡng và thừa kế." },
  { id: "ls-e", name: "Luật sư Hoàng Văn E (minh hoạ)", fields: ["Đất đai", "Dân sự"], area: "Nghệ An", years: 10, rating: 4.5, reviews: 47, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn thủ tục đất đai, chuyển nhượng và thừa kế tài sản." },
  { id: "ls-f", name: "Luật sư Võ Thị F (minh hoạ)", fields: ["Giao thông", "Dân sự"], area: "Cần Thơ", years: 6, rating: 4.4, reviews: 31, sample: true,
    bio: "Hồ sơ minh hoạ. Tư vấn xử lý vi phạm giao thông và bồi thường thiệt hại." },
];

export const lawyerById = (id: string) => lawyers.find((l) => l.id === id);
