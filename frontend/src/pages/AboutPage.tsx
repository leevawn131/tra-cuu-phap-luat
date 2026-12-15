import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";

const diff = [
  "Cảnh báo luật mới theo hợp đồng của chính bạn, không chỉ theo văn bản bạn tự chọn theo dõi.",
  "Bôi đen để hỏi ngay trên hợp đồng, như tra từ điển.",
  "Tóm tắt điều khoản sử dụng của ứng dụng và website trước khi bấm Đồng ý.",
  "Vòng khép kín trong một phần mềm: soạn hợp đồng, lưu, nhắc hạn, cảnh báo luật mới, kết nối luật sư.",
  "Hướng tới người không chuyên, chi phí thấp.",
];
const partners = ["Luật sư bên ngoài (tư vấn pháp lý khi phát triển ứng dụng)", "Nhân Hòa (tên miền, hosting)", "Google Play và Apple App Store (phát hành)", "Cổng thông tin pháp luật của Chính phủ (nguồn dữ liệu pháp luật)", "OpenAI qua API (AI hỏi đáp)", "VNPAY (thanh toán)"];

export default function AboutPage() {
  return (
    <main>
      <PageHead title="Giới thiệu" desc="VNeLaw là trợ lý pháp lý thông minh xoay quanh hợp đồng của chính bạn." crumbs={[{ label: "Giới thiệu" }]} />
      <div className="container page-body prose">
        <section id="ve-vnelaw">
          <h2>Về VNeLaw</h2>
          <p>VNeLaw là phần mềm (web và ứng dụng di động) hỗ trợ pháp lý bằng AI. Bạn có thể đọc hiểu, soạn thảo, lưu trữ và theo dõi hợp đồng; được cảnh báo khi có văn bản pháp luật mới ảnh hưởng; được hướng dẫn thủ tục và kết nối luật sư khi cần.</p>
          <p><strong>Slogan:</strong> Tra cứu dễ dàng – Hiểu luật rõ ràng – Vững vàng pháp lý. <strong>Motto:</strong> Pháp luật đồng hành cùng người dân.</p>
          <p>Đây là sản phẩm đồ án nhóm 03, lớp 64K CNTT CLC, môn Sáng tạo và khởi nghiệp, Đại học Vinh. Bản hiện tại là bản demo, nhiều dữ liệu là dữ liệu minh hoạ.</p>
          <h2>Điểm khác biệt</h2>
          <ul>{diff.map((d) => <li key={d}>{d}</li>)}</ul>
          <h2>Đối tác dự kiến</h2>
          <ul>{partners.map((d) => <li key={d}>{d}</li>)}</ul>
        </section>
        <section id="bao-mat">
          <h2>Chính sách bảo mật</h2>
          <p><em>Bản thảo cho bản demo, sẽ được hoàn thiện cùng tư vấn pháp lý trước khi phát hành.</em></p>
          <ul>
            <li>Nội dung hợp đồng và tài liệu bạn đưa vào chỉ dùng để cung cấp các tính năng bạn yêu cầu như tóm tắt, hỏi đáp và nhắc hạn.</li>
            <li>Bạn có quyền xem, sửa và xoá hợp đồng đã lưu trong tài khoản của mình.</li>
            <li>Chúng tôi không dùng nội dung hợp đồng của bạn để quảng cáo. Vị trí quảng cáo luôn gắn nhãn "Quảng cáo" và không làm thay đổi nội dung trả lời của chatbot.</li>
            <li>Trong bản demo, dữ liệu được lưu ngay trên trình duyệt của bạn và có thể xoá bằng nút "Đặt lại dữ liệu demo" ở trang Tài khoản.</li>
          </ul>
        </section>
        <section id="tuyen-bo">
          <h2>Tuyên bố không thay thế tư vấn luật sư</h2>
          <p>Nội dung trên VNeLaw, gồm câu trả lời của AI, bản tóm tắt và các tiện ích, chỉ mang tính tham khảo. Với vấn đề quan trọng hoặc phức tạp, hãy hỏi luật sư. Hãy luôn đối chiếu với văn bản gốc thông qua đường dẫn nguồn đi kèm.</p>
          <Disclaimer />
        </section>
      </div>
    </main>
  );
}
