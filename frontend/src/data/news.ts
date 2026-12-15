import type { NewsItem } from "../types";

// Dữ liệu minh hoạ: nội dung tổng quát, không nêu số liệu pháp lý cụ thể.
export const newsCategories = ["Dân sự", "Giao thông", "Lao động", "Đất đai", "Hôn nhân – Gia đình", "Tiêu dùng"];

const p = (a: string, b: string, c: string) => [a, b, c];

export const latestNews: NewsItem[] = [
  { id: 1, category: "Dân sự", date: "2026-10-03", title: "Những điểm người dân cần lưu ý khi ký hợp đồng thuê nhà", summary: "Tổng hợp các điều khoản về đặt cọc, thời hạn thuê và trách nhiệm sửa chữa.",
    body: p("Trước khi ký, hãy đọc kỹ phần thông tin của hai bên, mô tả căn nhà và thời hạn thuê. Mọi nội dung thỏa thuận miệng nên được ghi vào hợp đồng.",
      "Các điều khoản về đặt cọc, thanh toán, điều chỉnh giá thuê và trách nhiệm sửa chữa thường là nơi phát sinh tranh chấp. Hãy hỏi rõ trường hợp nào cọc được hoàn lại.",
      "Nếu có điều khoản chưa hiểu, bạn có thể bôi đen đoạn đó trên VNeLaw để được giải thích kèm căn cứ pháp lý.") },
  { id: 2, category: "Giao thông", date: "2026-10-02", title: "Cách tra cứu mức xử phạt vi phạm giao thông theo từng loại phương tiện", summary: "Hướng dẫn tìm nhanh mức phạt và hình thức xử phạt bổ sung.",
    body: p("Mức xử phạt phụ thuộc vào loại phương tiện, hành vi vi phạm và văn bản xử phạt đang có hiệu lực tại thời điểm vi phạm.",
      "Khi tra cứu, hãy chọn đúng loại phương tiện và đối chiếu với văn bản gốc do cơ quan có thẩm quyền ban hành.",
      "Công cụ trong mục Tiện ích chỉ là dữ liệu minh hoạ, hãy kiểm tra lại nguồn chính thức.") },
  { id: 3, category: "Lao động", date: "2026-10-01", title: "Quyền lợi của người lao động khi chấm dứt hợp đồng đúng quy định", summary: "Trợ cấp thôi việc, thời hạn báo trước và chốt sổ bảo hiểm.",
    body: p("Khi chấm dứt hợp đồng lao động, người lao động cần chú ý thời hạn báo trước, việc bàn giao công việc và thanh toán các khoản đến hạn.",
      "Hãy giữ lại bản sao quyết định chấm dứt, bảng lương và xác nhận bàn giao.",
      "Nếu có tranh chấp, nên tham khảo ý kiến luật sư trước khi ký các văn bản thỏa thuận.") },
  { id: 4, category: "Đất đai", date: "2026-09-30", title: "Hồ sơ cần chuẩn bị khi làm thủ tục chuyển nhượng quyền sử dụng đất", summary: "Danh sách giấy tờ và các bước thực hiện tại cơ quan có thẩm quyền.",
    body: p("Hồ sơ thường gồm giấy tờ về đất, giấy tờ nhân thân của các bên và hợp đồng chuyển nhượng theo đúng hình thức quy định.",
      "Nên kiểm tra tình trạng pháp lý của thửa đất trước khi đặt cọc hoặc chuyển tiền.",
      "Danh mục giấy tờ cụ thể có thể thay đổi theo từng địa phương, hãy hỏi cơ quan tiếp nhận.") },
  { id: 5, category: "Hôn nhân – Gia đình", date: "2026-09-29", title: "Thủ tục đăng ký khai sinh cho trẻ: những câu hỏi thường gặp", summary: "Nơi đăng ký, giấy tờ cần có và thời hạn thực hiện.",
    body: p("Cha mẹ nên đăng ký khai sinh cho trẻ sớm để thuận lợi cho các thủ tục sau này như bảo hiểm y tế và nhập học.",
      "Giấy tờ thường cần là giấy chứng sinh và giấy tờ tùy thân của cha mẹ.",
      "Thời hạn và nơi đăng ký cụ thể hãy xác nhận với cơ quan hộ tịch nơi cư trú.") },
  { id: 6, category: "Tiêu dùng", date: "2026-09-28", title: "Khi mua hàng trực tuyến bị lỗi, người tiêu dùng có thể làm gì?", summary: "Quyền đổi trả, khiếu nại và nơi tiếp nhận phản ánh.",
    body: p("Hãy lưu lại ảnh chụp sản phẩm, đơn hàng và trao đổi với người bán làm bằng chứng.",
      "Trước hết liên hệ người bán hoặc sàn thương mại điện tử để yêu cầu đổi, trả hoặc hoàn tiền theo chính sách đã công bố.",
      "Nếu không được giải quyết, bạn có thể gửi phản ánh tới cơ quan bảo vệ người tiêu dùng.") },
  { id: 7, category: "Dân sự", date: "2026-09-25", title: "Vì sao nên đọc kỹ điều khoản sử dụng trước khi bấm Đồng ý?", summary: "Những điều khoản về dữ liệu cá nhân, tự động gia hạn và giới hạn trách nhiệm.",
    body: p("Điều khoản sử dụng của ứng dụng thường dài và khó đọc, nhưng có thể chứa các nội dung về dữ liệu cá nhân và tự động gia hạn.",
      "Hãy chú ý phần thu thập dữ liệu, thời hạn hủy dịch vụ và việc thay đổi điều khoản.",
      "VNeLaw có thể tóm tắt điều khoản bạn dán vào để bạn nắm các điểm chính.") },
  { id: 8, category: "Lao động", date: "2026-09-22", title: "Thử việc cần lưu ý điều gì để tránh thiệt thòi?", summary: "Thỏa thuận thử việc, tiền lương và việc ký hợp đồng chính thức.",
    body: p("Thỏa thuận thử việc nên nêu rõ vị trí, thời gian, mức lương và tiêu chí đánh giá.",
      "Hãy yêu cầu bản sao thỏa thuận và lưu lại các trao đổi về kết quả thử việc.",
      "Sau thử việc, hãy kiểm tra hợp đồng chính thức có khớp với những gì đã thỏa thuận hay chưa.") },
];

export const newsById = (id: number) => latestNews.find((n) => n.id === id);
