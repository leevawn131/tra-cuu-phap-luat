import type { Citation } from "../types";

export const DISCLAIMER = "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư.";

export type Canned = { text: string; citations: Citation[]; followUps: string[]; suggestLawyer?: boolean };

// Câu trả lời mẫu (minh hoạ). Chỉ dẫn chiếu tên văn bản và điều khoản chắc chắn; không trích nguyên văn.
export const chatTopics: { keys: string[]; answer: Canned }[] = [
  { keys: ["thuê nhà", "thuê", "đặt cọc", "cọc", "nhà trọ"], answer: {
    text: "Với hợp đồng thuê nhà, bạn nên đọc kỹ ba nhóm nội dung: thời hạn và điều kiện gia hạn, giá thuê cùng cách điều chỉnh, và việc đặt cọc (khi nào được hoàn, khi nào mất cọc). Các quy định chung về hợp đồng thuê tài sản và đặt cọc nằm trong Bộ luật Dân sự. Hãy ghi rõ mọi thỏa thuận vào hợp đồng để tránh tranh chấp sau này.",
    citations: [
      { docId: "blds-2015", label: "Bộ luật Dân sự 2015, Điều 472", note: "Hợp đồng thuê tài sản" },
      { docId: "blds-2015", label: "Bộ luật Dân sự 2015, Điều 328", note: "Đặt cọc" },
      { docId: "lnha-2023", label: "Luật Nhà ở 2023", note: "Giao dịch về nhà ở" },
    ],
    followUps: ["Khi nào bên cho thuê được giữ lại tiền cọc?", "Chấm dứt hợp đồng thuê nhà trước hạn cần lưu ý gì?"] } },
  { keys: ["thử việc"], answer: {
    text: "Thử việc là giai đoạn hai bên đánh giá nhau trước khi ký hợp đồng chính thức. Bạn nên có thỏa thuận thử việc bằng văn bản, nêu rõ vị trí, thời gian, mức lương và tiêu chí đánh giá. Thời gian thử việc có giới hạn tối đa tùy theo tính chất công việc, bạn có thể đối chiếu trong Bộ luật Lao động.",
    citations: [
      { docId: "bllad-2019", label: "Bộ luật Lao động 2019, Điều 24", note: "Thử việc" },
      { docId: "bllad-2019", label: "Bộ luật Lao động 2019, Điều 25", note: "Thời gian thử việc" },
    ],
    followUps: ["Hết thử việc không ký hợp đồng thì sao?", "Lương thử việc được tính thế nào?"] } },
  { keys: ["chấm dứt hợp đồng lao động", "nghỉ việc", "thôi việc", "lao động", "sa thải"], answer: {
    text: "Khi chấm dứt hợp đồng lao động, hãy chú ý lý do chấm dứt, thời hạn báo trước và việc thanh toán các khoản đến hạn. Người lao động và người sử dụng lao động đều có những trường hợp được đơn phương chấm dứt, nhưng phải tuân thủ điều kiện và thủ tục. Nếu có tranh chấp, nên giữ lại các văn bản, tin nhắn và bảng lương.",
    citations: [
      { docId: "bllad-2019", label: "Bộ luật Lao động 2019, Điều 34", note: "Các trường hợp chấm dứt hợp đồng lao động" },
      { docId: "bllad-2019", label: "Bộ luật Lao động 2019, Điều 35", note: "Quyền đơn phương chấm dứt của người lao động" },
    ],
    followUps: ["Thời hạn báo trước là bao lâu?", "Tôi có được trợ cấp khi nghỉ việc không?"], suggestLawyer: true } },
  { keys: ["đất", "sổ đỏ", "sổ hồng", "chuyển nhượng", "quyền sử dụng đất"], answer: {
    text: "Thủ tục liên quan đến đất đai thường gồm kiểm tra tình trạng pháp lý của thửa đất, lập hợp đồng chuyển nhượng đúng hình thức và đăng ký tại cơ quan có thẩm quyền. Luật Đất đai 2024 là văn bản chính cần đối chiếu. Hồ sơ cụ thể có thể khác nhau theo từng địa phương nên bạn hãy xác nhận với cơ quan tiếp nhận.",
    citations: [{ docId: "lda-2024", label: "Luật Đất đai 2024", note: "Quyền sử dụng đất và thủ tục đăng ký" }],
    followUps: ["Cần kiểm tra gì trước khi đặt cọc mua đất?", "Hợp đồng chuyển nhượng cần công chứng không?"], suggestLawyer: true } },
  { keys: ["mua hàng", "trực tuyến", "đổi trả", "hoàn tiền", "tiêu dùng", "online"], answer: {
    text: "Khi mua hàng trực tuyến bị lỗi, bạn nên lưu lại ảnh sản phẩm, đơn hàng và trao đổi với người bán, rồi yêu cầu đổi, trả hoặc hoàn tiền theo chính sách đã công bố. Nếu không được giải quyết, bạn có thể gửi phản ánh đến cơ quan bảo vệ người tiêu dùng.",
    citations: [{ docId: "lntd-2023", label: "Luật Bảo vệ quyền lợi người tiêu dùng 2023", note: "Quyền của người tiêu dùng" }],
    followUps: ["Gửi khiếu nại ở đâu?", "Điều khoản đổi trả của sàn có bắt buộc không?"] } },
  { keys: ["hợp đồng", "điều khoản", "ký"], answer: {
    text: "Một hợp đồng có hiệu lực thường cần các bên có năng lực, tự nguyện, nội dung không vi phạm điều cấm và đúng hình thức theo quy định. Trước khi ký, hãy kiểm tra thông tin các bên, quyền và nghĩa vụ, thời hạn, chi phí và điều kiện chấm dứt. Bạn có thể dán hoặc tải hợp đồng lên để VNeLaw tóm tắt và nêu các điều khoản đáng chú ý.",
    citations: [
      { docId: "blds-2015", label: "Bộ luật Dân sự 2015, Điều 117", note: "Điều kiện có hiệu lực của giao dịch dân sự" },
      { docId: "blds-2015", label: "Bộ luật Dân sự 2015, Điều 385", note: "Khái niệm hợp đồng" },
    ],
    followUps: ["Tóm tắt giúp tôi một hợp đồng", "Điều khoản nào cần đặc biệt lưu ý?"] } },
];

export const chatFallback: Canned = {
  text: "Mình chưa có đủ căn cứ để trả lời chính xác câu hỏi này trong chế độ mẫu. Bạn có thể nêu rõ hơn lĩnh vực (dân sự, lao động, đất đai...) hoặc tra cứu trực tiếp trong mục Văn bản pháp luật. Với vấn đề phức tạp, bạn nên hỏi luật sư.",
  citations: [{ docId: "blds-2015", label: "Bộ luật Dân sự 2015", note: "Văn bản nền tảng về quan hệ dân sự" }],
  followUps: ["Hợp đồng thuê nhà cần lưu ý gì?", "Quy định về thử việc"], suggestLawyer: true,
};

export function cannedAnswer(question: string): Canned {
  const q = question.toLowerCase();
  const hit = chatTopics.find((t) => t.keys.some((k) => q.includes(k)));
  return hit ? hit.answer : chatFallback;
}

export const starterQuestions = [
  "Hợp đồng thuê nhà cần lưu ý điều gì?",
  "Quy định về thử việc theo Bộ luật Lao động",
  "Thủ tục chuyển nhượng quyền sử dụng đất",
  "Mua hàng trực tuyến bị lỗi thì làm thế nào?",
];
