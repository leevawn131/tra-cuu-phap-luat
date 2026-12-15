import PageHead from "../components/common/PageHead";
import Disclaimer from "../components/common/Disclaimer";

const DRAFT = "Bản nháp, cần luật sư rà soát trước khi ra mắt.";

export function TermsPage() {
  return (
    <main>
      <PageHead title="Điều khoản sử dụng" desc={DRAFT} crumbs={[{ label: "Điều khoản sử dụng" }]} />
      <div className="container page-body prose">
        <p><strong>{DRAFT}</strong></p>
        <h2>1. Dịch vụ</h2>
        <p>VNeLaw cung cấp công cụ tra cứu văn bản pháp luật, hỏi đáp bằng trí tuệ nhân tạo có trích dẫn, đọc và quản lý hợp đồng cá nhân. Nội dung chỉ mang tính tham khảo, không phải là tư vấn pháp lý và không thay thế luật sư.</p>
        <h2>2. Tài khoản</h2>
        <p>Bạn chịu trách nhiệm giữ bí mật mật khẩu và mọi hoạt động trong tài khoản. Bạn có quyền xuất dữ liệu và xoá tài khoản bất kỳ lúc nào trong trang Tài khoản.</p>
        <h2>3. Nội dung trả lời của AI</h2>
        <p>Câu trả lời được tạo tự động từ các văn bản pháp luật đã nạp vào hệ thống. Văn bản có thể chưa hợp nhất các lần sửa đổi, bổ sung. Hãy luôn mở đường dẫn trích dẫn để đối chiếu với văn bản chính thức trước khi quyết định.</p>
        <h2>4. Giới hạn sử dụng</h2>
        <p>Gói Free tối đa 10 câu hỏi mỗi ngày, Premium và Doanh nghiệp tối đa 200 câu hỏi mỗi ngày. Không được dùng dịch vụ để thu thập dữ liệu hàng loạt, tấn công hệ thống hoặc nhập nội dung trái pháp luật.</p>
        <h2>5. Thanh toán</h2>
        <p>Trong giai đoạn hiện tại, thanh toán là mô phỏng, chưa thu tiền thật.</p>
        <Disclaimer />
      </div>
    </main>
  );
}

export function PrivacyPage() {
  return (
    <main>
      <PageHead title="Chính sách bảo mật" desc={DRAFT} crumbs={[{ label: "Chính sách bảo mật" }]} />
      <div className="container page-body prose">
        <p><strong>{DRAFT}</strong></p>
        <h2>1. Dữ liệu chúng tôi lưu</h2>
        <ul>
          <li>Thông tin tài khoản: họ tên, email, mật khẩu đã băm (không lưu mật khẩu gốc).</li>
          <li>Hợp đồng bạn lưu: được mã hoá khi lưu trong cơ sở dữ liệu.</li>
          <li>Số lượt hỏi mỗi ngày để áp dụng giới hạn theo gói. Câu hỏi và nội dung hợp đồng không được ghi vào nhật ký hệ thống.</li>
        </ul>
        <h2>2. Gửi dữ liệu sang nhà cung cấp AI</h2>
        <p>Để tóm tắt, trích xuất và giải thích hợp đồng, nội dung hợp đồng và câu hỏi của bạn được gửi tới <strong>Groq</strong> (nhà cung cấp mô hình ngôn ngữ, máy chủ có thể đặt ngoài Việt Nam). Chúng tôi chỉ gửi khi bạn đã đồng ý. Bạn có thể rút lại đồng ý trong trang Tài khoản; khi đó chức năng tải và trích xuất hợp đồng sẽ tạm khoá.</p>
        <h2>3. Quyền của bạn</h2>
        <p>Bạn có quyền xem, sửa, xuất toàn bộ dữ liệu (JSON) và yêu cầu xoá tài khoản cùng toàn bộ dữ liệu trong trang Tài khoản.</p>
        <h2>4. Quảng cáo</h2>
        <p>Vị trí quảng cáo luật sư luôn gắn nhãn "Quảng cáo" và không làm thay đổi nội dung trả lời của chatbot. Chúng tôi không dùng nội dung hợp đồng để quảng cáo.</p>
        <h2>5. Liên hệ</h2>
        <p>Đồ án nhóm 03, Đại học Vinh. Cần bổ sung thông tin pháp nhân và đầu mối bảo vệ dữ liệu trước khi ra mắt.</p>
      </div>
    </main>
  );
}
