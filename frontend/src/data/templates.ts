import type { ContractTemplate } from "../types";

// Dữ liệu minh hoạ: nội dung điều khoản mang tính mẫu chung, cần được luật sư rà soát trước khi dùng thật.
const party = [
  { key: "partyA", label: "Bên A (họ tên hoặc tên đơn vị)", placeholder: "Ví dụ: Nguyễn Văn A (minh hoạ)" },
  { key: "partyB", label: "Bên B (họ tên hoặc tên đơn vị)", placeholder: "Ví dụ: Trần Thị B (minh hoạ)" },
];
const date = { key: "signDate", label: "Ngày ký", placeholder: "", type: "date" as const };

export const templates: ContractTemplate[] = [
  { id: "thue-nha", name: "Hợp đồng thuê nhà", kind: "Dân sự", icon: "home", popular: true, desc: "Cho thuê và thuê nhà ở, căn hộ, phòng trọ.",
    fields: [...party, { key: "address", label: "Địa chỉ nhà cho thuê", placeholder: "Số nhà, đường, phường, tỉnh" }, { key: "rent", label: "Giá thuê mỗi tháng (đồng)", placeholder: "0", type: "number" }, { key: "deposit", label: "Tiền đặt cọc (đồng)", placeholder: "0", type: "number" }, { key: "term", label: "Thời hạn thuê (tháng)", placeholder: "12", type: "number" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Đối tượng hợp đồng", text: "Bên A đồng ý cho Bên B thuê nhà tại địa chỉ {address} để sử dụng vào mục đích ở.", explain: "Nêu rõ tài sản cho thuê và mục đích sử dụng để tránh dùng sai mục đích." },
      { id: "c2", title: "Điều 2. Giá thuê và thanh toán", text: "Giá thuê là {rent} đồng mỗi tháng, thanh toán định kỳ theo thỏa thuận của hai bên.", explain: "Ghi rõ số tiền, hạn thanh toán và hình thức thanh toán." },
      { id: "c3", title: "Điều 3. Đặt cọc", text: "Bên B đặt cọc {deposit} đồng để bảo đảm thực hiện hợp đồng. Khoản cọc được xử lý theo thỏa thuận khi kết thúc hợp đồng.", explain: "Nên nêu rõ trường hợp được hoàn cọc và trường hợp mất cọc." },
      { id: "c4", title: "Điều 4. Thời hạn thuê", text: "Thời hạn thuê là {term} tháng, tính từ ngày ký hợp đồng.", explain: "Thời hạn là cơ sở để tính các mốc gia hạn và chấm dứt." },
      { id: "c5", title: "Điều 5. Sửa chữa và bảo trì", text: "Hai bên thỏa thuận trách nhiệm sửa chữa hư hỏng thông thường và hư hỏng lớn.", explain: "Phân chia trách nhiệm sửa chữa giúp tránh tranh chấp về chi phí." },
      { id: "c6", title: "Điều 6. Chấm dứt hợp đồng", text: "Mỗi bên được chấm dứt hợp đồng theo các điều kiện và thời hạn báo trước đã thỏa thuận.", explain: "Cần thống nhất thời hạn báo trước và hậu quả khi chấm dứt sớm." },
    ] },
  { id: "lao-dong", name: "Hợp đồng lao động", kind: "Lao động", icon: "badge", popular: true, desc: "Thỏa thuận giữa người sử dụng lao động và người lao động.",
    fields: [{ key: "partyA", label: "Người sử dụng lao động", placeholder: "Công ty minh hoạ" }, { key: "partyB", label: "Người lao động", placeholder: "Nguyễn Văn A (minh hoạ)" }, { key: "position", label: "Vị trí công việc", placeholder: "Nhân viên" }, { key: "salary", label: "Mức lương mỗi tháng (đồng)", placeholder: "0", type: "number" }, { key: "term", label: "Thời hạn hợp đồng (tháng)", placeholder: "12", type: "number" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Công việc và địa điểm làm việc", text: "Người lao động đảm nhận vị trí {position} tại địa điểm do hai bên thống nhất.", explain: "Nêu rõ công việc để tránh bị điều chuyển ngoài thỏa thuận." },
      { id: "c2", title: "Điều 2. Thời hạn hợp đồng", text: "Hợp đồng có thời hạn {term} tháng kể từ ngày ký.", explain: "Cần xác định loại hợp đồng và thời hạn rõ ràng." },
      { id: "c3", title: "Điều 3. Tiền lương", text: "Mức lương là {salary} đồng mỗi tháng, trả theo kỳ hạn thỏa thuận.", explain: "Ghi rõ lương, phụ cấp, hạn trả và hình thức trả." },
      { id: "c4", title: "Điều 4. Thời giờ làm việc, nghỉ ngơi", text: "Thời giờ làm việc và nghỉ ngơi thực hiện theo thỏa thuận và quy định pháp luật.", explain: "Nên nêu giờ làm, ngày nghỉ và chế độ làm thêm giờ." },
      { id: "c5", title: "Điều 5. Bảo hiểm", text: "Hai bên thực hiện đóng bảo hiểm theo quy định của pháp luật.", explain: "Quyền lợi bảo hiểm cần được ghi nhận trong hợp đồng." },
      { id: "c6", title: "Điều 6. Chấm dứt hợp đồng", text: "Việc chấm dứt hợp đồng thực hiện theo quy định pháp luật và thời hạn báo trước.", explain: "Hiểu rõ quyền đơn phương chấm dứt của mỗi bên." },
    ] },
  { id: "mua-ban", name: "Hợp đồng mua bán tài sản", kind: "Dân sự", icon: "sell", desc: "Mua bán hàng hóa, tài sản giữa hai bên.",
    fields: [...party, { key: "asset", label: "Tài sản mua bán", placeholder: "Mô tả tài sản" }, { key: "price", label: "Giá bán (đồng)", placeholder: "0", type: "number" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Tài sản mua bán", text: "Bên A bán và Bên B mua tài sản: {asset}.", explain: "Mô tả tài sản đủ chi tiết để xác định được." },
      { id: "c2", title: "Điều 2. Giá và thanh toán", text: "Giá bán là {price} đồng, thanh toán theo thỏa thuận của hai bên.", explain: "Nêu rõ giá, đợt thanh toán và hình thức thanh toán." },
      { id: "c3", title: "Điều 3. Giao nhận tài sản", text: "Việc giao nhận thực hiện tại thời điểm và địa điểm hai bên thống nhất.", explain: "Thời điểm chuyển giao rủi ro thường là thời điểm giao nhận." },
      { id: "c4", title: "Điều 4. Bảo hành và trách nhiệm", text: "Bên bán chịu trách nhiệm về chất lượng và nguồn gốc tài sản theo thỏa thuận.", explain: "Nên ghi rõ thời hạn và phạm vi bảo hành." },
      { id: "c5", title: "Điều 5. Giải quyết tranh chấp", text: "Tranh chấp được giải quyết bằng thương lượng, nếu không được thì đưa ra cơ quan có thẩm quyền.", explain: "Chọn cách giải quyết tranh chấp ngay từ đầu giúp tiết kiệm thời gian." },
    ] },
  { id: "dich-vu", name: "Hợp đồng dịch vụ", kind: "Dịch vụ", icon: "handyman", popular: true, desc: "Cung cấp và sử dụng dịch vụ có thù lao.",
    fields: [{ key: "partyA", label: "Bên sử dụng dịch vụ", placeholder: "Nguyễn Văn A (minh hoạ)" }, { key: "partyB", label: "Bên cung cấp dịch vụ", placeholder: "Công ty minh hoạ" }, { key: "service", label: "Nội dung dịch vụ", placeholder: "Mô tả dịch vụ" }, { key: "fee", label: "Phí dịch vụ (đồng)", placeholder: "0", type: "number" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Nội dung dịch vụ", text: "Bên cung cấp thực hiện dịch vụ: {service}.", explain: "Nêu rõ phạm vi, kết quả cần bàn giao và tiêu chí nghiệm thu." },
      { id: "c2", title: "Điều 2. Phí dịch vụ", text: "Phí dịch vụ là {fee} đồng, thanh toán theo tiến độ hai bên thỏa thuận.", explain: "Nên chia đợt thanh toán gắn với tiến độ hoàn thành." },
      { id: "c3", title: "Điều 3. Thời hạn thực hiện", text: "Dịch vụ được thực hiện trong thời hạn hai bên thống nhất.", explain: "Cần có mốc thời gian để xác định chậm tiến độ." },
      { id: "c4", title: "Điều 4. Bảo mật thông tin", text: "Hai bên giữ bí mật thông tin liên quan đến hợp đồng.", explain: "Quan trọng khi dịch vụ liên quan đến dữ liệu hoặc ý tưởng." },
      { id: "c5", title: "Điều 5. Chấm dứt và bồi thường", text: "Hợp đồng chấm dứt theo thỏa thuận; bên vi phạm chịu trách nhiệm theo quy định.", explain: "Nên nêu rõ mức phạt hoặc cách tính thiệt hại nếu có." },
    ] },
  { id: "vay-tien", name: "Hợp đồng vay tài sản", kind: "Dân sự", icon: "payments", desc: "Vay và cho vay giữa cá nhân hoặc tổ chức.",
    fields: [{ key: "partyA", label: "Bên cho vay", placeholder: "Nguyễn Văn A (minh hoạ)" }, { key: "partyB", label: "Bên vay", placeholder: "Trần Thị B (minh hoạ)" }, { key: "amount", label: "Số tiền vay (đồng)", placeholder: "0", type: "number" }, { key: "term", label: "Thời hạn vay (tháng)", placeholder: "6", type: "number" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Số tiền và mục đích vay", text: "Bên A cho Bên B vay {amount} đồng.", explain: "Ghi rõ số tiền, đơn vị và mục đích vay." },
      { id: "c2", title: "Điều 2. Thời hạn và hoàn trả", text: "Thời hạn vay là {term} tháng, Bên B hoàn trả theo thỏa thuận.", explain: "Nêu ngày đến hạn và cách trả (một lần hoặc nhiều lần)." },
      { id: "c3", title: "Điều 3. Lãi suất", text: "Lãi suất do hai bên thỏa thuận trong phạm vi pháp luật cho phép.", explain: "Lãi suất vượt mức pháp luật cho phép có thể không được công nhận." },
      { id: "c4", title: "Điều 4. Vi phạm và xử lý", text: "Trường hợp chậm trả, bên vay chịu trách nhiệm theo thỏa thuận.", explain: "Nên nêu rõ hậu quả khi chậm trả." },
    ] },
  { id: "hop-tac", name: "Hợp đồng hợp tác kinh doanh", kind: "Doanh nghiệp", icon: "handshake", desc: "Hợp tác giữa các bên để cùng thực hiện hoạt động kinh doanh.",
    fields: [...party, { key: "project", label: "Nội dung hợp tác", placeholder: "Mô tả dự án" }, { key: "ratio", label: "Tỷ lệ góp vốn và chia lợi nhuận", placeholder: "Ví dụ: theo thỏa thuận" }, date],
    clauses: [
      { id: "c1", title: "Điều 1. Nội dung hợp tác", text: "Hai bên hợp tác thực hiện: {project}.", explain: "Phạm vi hợp tác rõ ràng giúp tránh tranh chấp về trách nhiệm." },
      { id: "c2", title: "Điều 2. Góp vốn và chia lợi nhuận", text: "Tỷ lệ góp vốn và phân chia lợi nhuận: {ratio}.", explain: "Nêu rõ cách chia lãi, chia lỗ và cách xử lý khi cần thêm vốn." },
      { id: "c3", title: "Điều 3. Quản lý và điều hành", text: "Hai bên thống nhất cơ chế quản lý, điều hành và quyết định các vấn đề quan trọng.", explain: "Cần xác định ai có quyền quyết định và quyết định thế nào." },
      { id: "c4", title: "Điều 4. Chấm dứt hợp tác", text: "Hợp tác chấm dứt theo thỏa thuận và quy định pháp luật.", explain: "Nên nêu cách thanh lý tài sản khi chấm dứt." },
    ] },
];

export const templateKinds = Array.from(new Set(templates.map((t) => t.kind)));
export const templateById = (id: string) => templates.find((t) => t.id === id);

export function fillClause(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => values[k]?.trim() || `[${k}]`);
}
