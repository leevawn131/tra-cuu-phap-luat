import type { LegalDoc } from "../types";

const OUT = ["Phạm vi, đối tượng áp dụng", "Quyền và nghĩa vụ", "Trình tự, thủ tục", "Xử lý vi phạm", "Điều khoản thi hành"];

type Real = Omit<LegalDoc, "kind" | "issuer" | "status" | "outline" | "sample" | "summary"> & { kind: "Luật" | "Bộ luật" };
const real = (r: Real, summary: string): LegalDoc => ({
  ...r, issuer: "Quốc hội", status: "Còn hiệu lực", outline: OUT, sample: false, summary,
});

// Các luật và bộ luật dưới đây là văn bản có thật (chỉ nêu tên, số hiệu, ngày hiệu lực). Phần tóm tắt là mô tả chung, không trích nguyên văn.
export const documents: LegalDoc[] = [
  real({ id: "blds-2015", title: "Bộ luật Dân sự 2015", kind: "Bộ luật", number: "91/2015/QH13", year: 2015, effectiveDate: "2017-01-01", field: "Dân sự" },
    "Bộ luật nền tảng về quan hệ dân sự, gồm giao dịch, hợp đồng, tài sản, thừa kế và bồi thường thiệt hại."),
  real({ id: "bllad-2019", title: "Bộ luật Lao động 2019", kind: "Bộ luật", number: "45/2019/QH14", year: 2019, effectiveDate: "2021-01-01", field: "Lao động" },
    "Quy định về hợp đồng lao động, thử việc, tiền lương, thời giờ làm việc và chấm dứt hợp đồng lao động."),
  real({ id: "lda-2024", title: "Luật Đất đai 2024", kind: "Luật", number: "31/2024/QH15", year: 2024, effectiveDate: "2024-08-01", field: "Đất đai" },
    "Quy định về quyền sử dụng đất, thu hồi đất, giá đất và thủ tục đăng ký, cấp giấy chứng nhận."),
  real({ id: "lnha-2023", title: "Luật Nhà ở 2023", kind: "Luật", number: "27/2023/QH15", year: 2023, effectiveDate: "2024-08-01", field: "Nhà ở" },
    "Quy định về phát triển, quản lý, sử dụng nhà ở và giao dịch về nhà ở."),
  real({ id: "ldn-2020", title: "Luật Doanh nghiệp 2020", kind: "Luật", number: "59/2020/QH14", year: 2020, effectiveDate: "2021-01-01", field: "Doanh nghiệp" },
    "Quy định về việc thành lập, tổ chức quản lý, hoạt động và giải thể doanh nghiệp."),
  real({ id: "lgdt-2023", title: "Luật Giao dịch điện tử 2023", kind: "Luật", number: "20/2023/QH15", year: 2023, effectiveDate: "2024-07-01", field: "Dân sự" },
    "Quy định về giao dịch bằng phương tiện điện tử, hợp đồng điện tử và chữ ký điện tử."),
  real({ id: "lntd-2023", title: "Luật Bảo vệ quyền lợi người tiêu dùng 2023", kind: "Luật", number: "19/2023/QH15", year: 2023, effectiveDate: "2024-07-01", field: "Tiêu dùng" },
    "Quy định về quyền của người tiêu dùng, trách nhiệm của bên bán và giải quyết tranh chấp tiêu dùng."),
  real({ id: "lhn-2014", title: "Luật Hôn nhân và gia đình 2014", kind: "Luật", number: "52/2014/QH13", year: 2014, effectiveDate: "2015-01-01", field: "Hôn nhân – Gia đình" },
    "Quy định về kết hôn, quan hệ vợ chồng, cha mẹ và con, cấp dưỡng và giải quyết ly hôn."),
  real({ id: "ltatgt-2024", title: "Luật Trật tự, an toàn giao thông đường bộ 2024", kind: "Luật", number: "36/2024/QH15", year: 2024, effectiveDate: "2025-01-01", field: "Giao thông" },
    "Quy định về quy tắc giao thông, phương tiện, người lái xe và quản lý trật tự, an toàn giao thông đường bộ."),

  // Dữ liệu minh hoạ: số hiệu và nội dung chỉ để dựng giao diện.
  { id: "mh-nd-1", title: "Nghị định quy định chi tiết thi hành luật trong lĩnh vực đất đai", kind: "Nghị định", number: "00/0000/NĐ-CP", issuer: "Chính phủ", year: 2026,
    effectiveDate: "2026-12-14", status: "Còn hiệu lực", field: "Đất đai", isNew: true, sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ về nghị định hướng dẫn thi hành, thay bằng dữ liệu thật từ nguồn chính thống." },
  { id: "mh-nd-2", title: "Nghị định hướng dẫn về hợp đồng lao động và thử việc", kind: "Nghị định", number: "00/0001/NĐ-CP", issuer: "Chính phủ", year: 2026,
    effectiveDate: "2026-11-20", status: "Còn hiệu lực", field: "Lao động", isNew: true, sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ, dùng để thử bộ lọc và trang chi tiết." },
  { id: "mh-nd-3", title: "Nghị định về quản lý hoạt động kinh doanh dịch vụ", kind: "Nghị định", number: "00/0002/NĐ-CP", issuer: "Chính phủ", year: 2025,
    effectiveDate: "2025-07-01", status: "Còn hiệu lực", field: "Doanh nghiệp", sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ, dùng để thử bộ lọc và trang chi tiết." },
  { id: "mh-tt-1", title: "Thông tư hướng dẫn biểu mẫu hồ sơ trong lĩnh vực nhà ở", kind: "Thông tư", number: "00/0000/TT-BXD", issuer: "Bộ Xây dựng", year: 2026,
    effectiveDate: "2026-11-01", status: "Còn hiệu lực", field: "Nhà ở", isNew: true, sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ về thông tư hướng dẫn biểu mẫu, thay bằng dữ liệu thật." },
  { id: "mh-tt-2", title: "Thông tư hướng dẫn thủ tục hành chính trong lĩnh vực tư pháp", kind: "Thông tư", number: "00/0000/TT-BTP", issuer: "Bộ Tư pháp", year: 2025,
    effectiveDate: "2025-09-15", status: "Còn hiệu lực", field: "Dân sự", sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ, dùng để thử bộ lọc và trang chi tiết." },
  { id: "mh-tt-3", title: "Thông tư quy định về chế độ báo cáo định kỳ (đã hết hiệu lực)", kind: "Thông tư", number: "00/0000/TT-BLĐTBXH", issuer: "Bộ Lao động – Thương binh và Xã hội", year: 2019,
    effectiveDate: "2019-06-01", status: "Hết hiệu lực", field: "Lao động", sample: true, outline: OUT,
    summary: "Ví dụ văn bản hết hiệu lực để thử trạng thái và bộ lọc." },
  { id: "mh-nq-1", title: "Nghị quyết về nhiệm vụ, giải pháp trọng tâm", kind: "Nghị quyết", number: "00/NQ-CP", issuer: "Chính phủ", year: 2026,
    effectiveDate: "2026-12-01", status: "Còn hiệu lực", field: "Doanh nghiệp", isNew: true, sample: true, outline: OUT,
    summary: "Nội dung mô tả minh hoạ về nghị quyết, thay bằng dữ liệu thật." },
];

// Lĩnh vực và năm dùng cho bộ lọc: gồm cả dữ liệu mẫu và các văn bản thật đã nạp ở backend (data/sources.yaml).
const REAL_FIELDS = ["Giao thông", "Đất đai", "Doanh nghiệp", "Tài chính", "Thuế", "Lao động", "Y tế", "Hành chính", "Dân sự", "Hôn nhân và gia đình", "Tố tụng", "Hình sự", "Sở hữu trí tuệ", "Công nghệ thông tin", "Môi trường", "Xây dựng", "Nhà ở", "Tiêu dùng", "Dữ liệu cá nhân", "Giáo dục", "Hiến pháp"];
export const docFields = Array.from(new Set([...documents.map((d) => d.field), ...REAL_FIELDS])).sort((a, b) => a.localeCompare(b, "vi"));
export const docYears = Array.from(new Set([...documents.map((d) => d.year), ...Array.from({ length: 27 }, (_, i) => 2026 - i)])).sort((a, b) => b - a);
export const docById = (id: string) => documents.find((d) => d.id === id);
