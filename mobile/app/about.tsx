import { Text, View } from "react-native";
import Screen from "../src/components/Screen";
import { Card, Disclaimer, H2, Muted } from "../src/components/ui";
import { color, font, space } from "../src/theme";

const diff = [
  "Cảnh báo luật mới theo hợp đồng của chính bạn.",
  "Bôi đen để hỏi ngay trên hợp đồng, như tra từ điển.",
  "Tóm tắt điều khoản sử dụng trước khi bấm Đồng ý.",
  "Vòng khép kín: soạn hợp đồng, lưu, nhắc hạn, cảnh báo luật mới, kết nối luật sư.",
  "Hướng tới người không chuyên, chi phí thấp.",
];
const partners = ["Luật sư bên ngoài", "Nhân Hòa (tên miền, hosting)", "Google Play và Apple App Store (phát hành)", "Cổng thông tin pháp luật của Chính phủ (nguồn dữ liệu)", "OpenAI qua API (AI hỏi đáp)", "VNPAY (thanh toán)"];

export default function About() {
  return (
    <Screen title="Giới thiệu">
      <Card style={{ gap: space[2] }}>
        <H2>Về VNeLaw</H2>
        <Muted>VNeLaw là phần mềm hỗ trợ pháp lý bằng AI, xoay quanh hợp đồng của chính bạn: đọc hiểu, soạn thảo, lưu trữ, theo dõi hợp đồng, cảnh báo khi có luật mới và kết nối luật sư khi cần.</Muted>
        <Muted>Slogan: Tra cứu dễ dàng – Hiểu luật rõ ràng – Vững vàng pháp lý. Motto: Pháp luật đồng hành cùng người dân.</Muted>
        <Muted>Đồ án nhóm 03, lớp 64K CNTT CLC, môn Sáng tạo và khởi nghiệp, Đại học Vinh. Đây là bản demo, nhiều dữ liệu là dữ liệu minh hoạ.</Muted>
      </Card>
      <Card style={{ gap: space[1] }}><H2>Điểm khác biệt</H2>{diff.map((d) => <Muted key={d}>• {d}</Muted>)}</Card>
      <Card style={{ gap: space[1] }}><H2>Đối tác dự kiến</H2>{partners.map((d) => <Muted key={d}>• {d}</Muted>)}</Card>
      <Card style={{ gap: space[1] }}>
        <H2>Chính sách bảo mật</H2>
        <Text style={{ fontFamily: font.regular, fontStyle: "italic", color: color.muted }}>Bản thảo cho bản demo, sẽ hoàn thiện cùng tư vấn pháp lý trước khi phát hành.</Text>
        <Muted>• Nội dung hợp đồng và tài liệu bạn đưa vào chỉ dùng để cung cấp các tính năng bạn yêu cầu.</Muted>
        <Muted>• Bạn có quyền xem, sửa và xoá hợp đồng đã lưu trong tài khoản.</Muted>
        <Muted>• Vị trí quảng cáo luôn gắn nhãn “Quảng cáo” và không làm thay đổi nội dung trả lời của chatbot.</Muted>
        <Muted>• Trong bản demo, dữ liệu lưu ngay trên thiết bị và có thể xoá bằng nút “Đặt lại dữ liệu demo” ở mục Tài khoản.</Muted>
      </Card>
      <Card style={{ gap: space[1] }}><H2>Tuyên bố không thay thế tư vấn luật sư</H2><Muted>Nội dung trên VNeLaw chỉ mang tính tham khảo. Với vấn đề quan trọng hoặc phức tạp, hãy hỏi luật sư và luôn đối chiếu văn bản gốc qua đường dẫn nguồn đi kèm.</Muted><View><Disclaimer /></View></Card>
    </Screen>
  );
}
