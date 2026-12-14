// Tóm tắt mẫu bằng quy tắc đơn giản (không dùng AI thật). Kết quả chỉ mang tính minh hoạ.
export type Summary = {
  kind: string;
  sections: { label: string; value: string }[];
  flags: { clause: string; level: "Cao" | "Trung bình" | "Thấp"; note: string; citations?: import("../types").Citation[] }[];
};

const rules: { re: RegExp; level: "Cao" | "Trung bình" | "Thấp"; note: string }[] = [
  { re: /(phạt|bồi thường|vi phạm)/i, level: "Cao", note: "Có nội dung về phạt hoặc bồi thường. Hãy xem kỹ mức và điều kiện áp dụng." },
  { re: /(đơn phương|chấm dứt)/i, level: "Cao", note: "Điều kiện chấm dứt hợp đồng. Kiểm tra thời hạn báo trước và hậu quả." },
  { re: /(gia hạn|tự động)/i, level: "Trung bình", note: "Có nội dung gia hạn. Kiểm tra gia hạn có tự động hay không." },
  { re: /(đặt cọc|cọc)/i, level: "Trung bình", note: "Điều khoản đặt cọc. Kiểm tra trường hợp được hoàn và mất cọc." },
  { re: /(bảo mật|dữ liệu cá nhân|thông tin cá nhân)/i, level: "Trung bình", note: "Liên quan đến dữ liệu hoặc bảo mật thông tin." },
  { re: /(tranh chấp|tòa án|trọng tài)/i, level: "Thấp", note: "Cách giải quyết tranh chấp." },
];

function guessKind(t: string): string {
  if (/thuê nhà|cho thuê|bên thuê/i.test(t)) return "Hợp đồng thuê nhà";
  if (/lao động|người sử dụng lao động|tiền lương/i.test(t)) return "Hợp đồng lao động";
  if (/mua bán|bên bán|bên mua/i.test(t)) return "Hợp đồng mua bán";
  if (/điều khoản sử dụng|người dùng|ứng dụng|dịch vụ/i.test(t)) return "Điều khoản sử dụng dịch vụ";
  if (/nghị định|thông tư|luật/i.test(t)) return "Văn bản pháp luật";
  return "Văn bản chưa xác định loại";
}

export function summarize(text: string): Summary {
  const clean = text.trim();
  const lines = clean.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const flags: Summary["flags"] = [];
  for (const line of lines) {
    for (const r of rules) {
      if (r.re.test(line) && flags.length < 6 && !flags.some((f) => f.clause === line.slice(0, 60))) {
        flags.push({ clause: line.slice(0, 60) + (line.length > 60 ? "…" : ""), level: r.level, note: r.note });
        break;
      }
    }
  }
  const has = (re: RegExp) => (re.test(clean) ? "Có đề cập trong văn bản" : "Chưa thấy nêu rõ");
  return {
    kind: guessKind(clean),
    sections: [
      { label: "Đối tượng", value: has(/(bên a|bên b|bên cho|bên thuê|người sử dụng|người lao động)/i) },
      { label: "Quyền và nghĩa vụ", value: has(/(quyền|nghĩa vụ|trách nhiệm)/i) },
      { label: "Thời hạn", value: has(/(thời hạn|ngày|tháng|năm)/i) },
      { label: "Chi phí", value: has(/(giá|phí|tiền|thanh toán|đồng)/i) },
      { label: "Điều kiện chấm dứt", value: has(/(chấm dứt|hủy|đơn phương)/i) },
    ],
    flags,
  };
}

export const sampleText = `Điều 1. Bên A cho Bên B thuê căn nhà để ở, thời hạn thuê 12 tháng.
Điều 2. Giá thuê thanh toán vào ngày 05 hằng tháng. Chậm thanh toán quá 10 ngày, Bên A có quyền phạt theo thỏa thuận.
Điều 3. Bên B đặt cọc một khoản tiền. Khoản cọc được hoàn lại khi kết thúc hợp đồng sau khi trừ chi phí hư hỏng.
Điều 4. Hợp đồng tự động gia hạn nếu không bên nào thông báo trước 30 ngày.
Điều 5. Bên chấm dứt hợp đồng sai quy định phải bồi thường cho bên kia.
Điều 6. Tranh chấp được giải quyết bằng thương lượng, nếu không được thì yêu cầu cơ quan có thẩm quyền giải quyết.`;
