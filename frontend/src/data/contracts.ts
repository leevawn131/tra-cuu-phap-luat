import type { AlertItem, UserContract } from "../types";

const iso = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

// Dữ liệu minh hoạ: hợp đồng thuê nhà mẫu dùng để thử F3, F4, F5.
export const sampleClauses = [
  { id: "d1", title: "Điều 1. Đối tượng hợp đồng", tags: ["nhà", "tài sản"],
    text: "Bên A cho Bên B thuê căn nhà tại địa chỉ minh hoạ để sử dụng làm nơi ở. Bên B không được sử dụng nhà vào mục đích khác khi chưa có sự đồng ý bằng văn bản của Bên A." },
  { id: "d2", title: "Điều 2. Thời hạn thuê", tags: ["thời hạn", "gia hạn"],
    text: "Thời hạn thuê là 12 tháng. Khi hết hạn, nếu hai bên đồng ý thì có thể gia hạn bằng phụ lục hợp đồng. Bên muốn không gia hạn phải thông báo cho bên kia trước 30 ngày." },
  { id: "d3", title: "Điều 3. Tiền đặt cọc", tags: ["đặt cọc", "hoàn cọc"],
    text: "Bên B đặt cọc một khoản tiền theo thỏa thuận. Khoản cọc được hoàn lại khi kết thúc hợp đồng sau khi trừ các khoản chi phí hư hỏng và nợ phát sinh (nếu có). Bên B từ chối thuê sau khi cọc thì mất khoản cọc." },
  { id: "d4", title: "Điều 4. Giá thuê và thanh toán", tags: ["giá thuê", "thanh toán"],
    text: "Giá thuê được trả vào ngày 05 hằng tháng. Chậm thanh toán quá 10 ngày, Bên A có quyền áp dụng khoản phạt theo thỏa thuận." },
  { id: "d5", title: "Điều 5. Điều chỉnh giá thuê", tags: ["giá thuê", "điều chỉnh"],
    text: "Bên A được điều chỉnh giá thuê khi gia hạn hợp đồng với điều kiện thông báo trước cho Bên B. Mức điều chỉnh do hai bên thỏa thuận." },
  { id: "d6", title: "Điều 6. Sửa chữa và bảo trì", tags: ["sửa chữa", "chi phí"],
    text: "Bên B chịu chi phí sửa chữa nhỏ do sử dụng thông thường. Bên A chịu chi phí sửa chữa lớn liên quan đến kết cấu nhà." },
  { id: "d7", title: "Điều 7. Chấm dứt hợp đồng", tags: ["chấm dứt", "đặt cọc", "thời hạn"],
    text: "Mỗi bên được chấm dứt hợp đồng trước hạn nếu thông báo trước 30 ngày. Bên chấm dứt sai quy định phải bồi thường cho bên kia theo thỏa thuận." },
  { id: "d8", title: "Điều 8. Giải quyết tranh chấp", tags: ["tranh chấp"],
    text: "Tranh chấp được giải quyết bằng thương lượng. Nếu không đạt được thỏa thuận, các bên có quyền yêu cầu cơ quan có thẩm quyền giải quyết." },
];

export const sampleContract: UserContract = {
  id: "hd-mau-1",
  name: "Hợp đồng thuê nhà (mẫu minh hoạ)",
  kind: "Thuê nhà",
  parties: "Bên A: Nguyễn Văn A (minh hoạ) | Bên B: Trần Thị B (minh hoạ)",
  startDate: iso(-300),
  endDate: iso(65),
  renewNote: "Gia hạn bằng phụ lục, thông báo trước 30 ngày",
  keyClauses: ["Đặt cọc và hoàn cọc", "Điều chỉnh giá thuê khi gia hạn", "Thông báo trước 30 ngày khi chấm dứt"],
  clauses: sampleClauses,
  sample: true,
  milestones: [
    { id: "m1", label: "Ngày bắt đầu thuê", date: iso(-300), kind: "start" },
    { id: "m2", label: "Hạn đóng tiền thuê tháng tới", date: iso(3), kind: "payment" },
    { id: "m3", label: "Hạn thông báo gia hạn hoặc không gia hạn", date: iso(35), kind: "renew" },
    { id: "m4", label: "Ngày hết hạn hợp đồng", date: iso(65), kind: "expire" },
  ],
};

export const sampleAlerts: AlertItem[] = [
  { id: "al-1", title: "Có văn bản mới có thể ảnh hưởng đến Điều 5 trong hợp đồng thuê nhà của bạn", docId: "mh-tt-1", contractId: "hd-mau-1", clauseId: "d5", clauseLabel: "Điều 5. Điều chỉnh giá thuê",
    level: "Trung bình", date: iso(-2),
    detail: "Thông báo minh hoạ: văn bản mới liên quan đến nhà ở được ban hành. Bạn nên xem lại điều khoản về điều chỉnh giá thuê khi gia hạn." },
  { id: "al-2", title: "Văn bản mới liên quan đến đặt cọc có thể ảnh hưởng Điều 3", docId: "mh-nd-1", contractId: "hd-mau-1", clauseId: "d3", clauseLabel: "Điều 3. Tiền đặt cọc",
    level: "Thấp", date: iso(-8),
    detail: "Thông báo minh hoạ: nên đối chiếu quy định mới với cách hoàn cọc đã thỏa thuận." },
];
