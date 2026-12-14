# VNeLaw – Trợ lý pháp lý thông minh (đồ án nhóm môn "Sáng tạo và khởi nghiệp")

File này mô tả toàn bộ bối cảnh, chức năng và luồng sử dụng của VNeLaw để Claude hiểu đúng sản phẩm trước khi viết code. Nội dung lấy từ báo cáo của nhóm (file Word DASTKN03). Đức sẽ chỉnh dần từng luồng; xem mục 13 về cách chỉnh.

## 1. Dự án trong một đoạn

VNeLaw là phần mềm (web và ứng dụng di động) hỗ trợ pháp lý thông minh dùng AI, đóng vai trò trợ lý pháp lý cá nhân xoay quanh **hợp đồng của chính người dùng**. Không chỉ là kho tra cứu văn bản luật, VNeLaw giúp người không học luật đọc hiểu, soạn thảo, lưu trữ và theo dõi hợp đồng, tự cảnh báo khi có văn bản pháp luật mới ảnh hưởng đến hợp đồng đang có, hướng dẫn thủ tục pháp lý, kết nối luật sư khi cần, và có thêm tiện ích như tin tức pháp luật, tra cứu văn bản, tra cứu phạt nguội.

- Môn học: Sáng tạo và khởi nghiệp, Nhóm 03, lớp 64K CNTT CLC, Đại học Vinh. Môn này chấm chủ yếu kế hoạch kinh doanh (BMC, bảng tài chính, báo cáo), không chấm nặng công nghệ.
- Sản phẩm chỉ để giáo viên xem demo. Ưu tiên số 1: **giao diện đẹp, UX mượt, luồng demo chạy trơn tru**. Backend chỉ cần mỏng.
- Tên miền dự kiến: vnelaw.com.vn.
- Slogan: "Tra cứu dễ dàng – Hiểu luật rõ ràng – Vững vàng pháp lý". Motto: "Pháp luật đồng hành cùng người dân". Khẩu hiệu trang chủ: "Đồng hành cùng người dân vào kỷ nguyên mới".
- Người làm chính phần code hiện tại: Đức (nhánh `vanduc`). Thành viên nhóm: Đức, Văn, Việt Anh, Huy, Quốc, Phúc.

## 2. Vấn đề và đối tượng

Vấn đề:
- Người dân và hộ kinh doanh nhỏ ký hợp đồng mà không hiểu hết điều khoản, không biết điều khoản dựa trên quy định nào.
- Pháp luật thay đổi liên tục nhưng người dùng không có công cụ biết thay đổi đó có ảnh hưởng hợp đồng của mình không.
- Thuê luật sư cho việc nhỏ (đọc hợp đồng thuê nhà, hỏi thủ tục đăng ký kinh doanh) khá đắt.

Khách hàng mục tiêu (nhóm quyết định gộp thành một nhóm chung: "Người có nhu cầu tra cứu"):
- Cá nhân, người dân: người đi thuê nhà, người lao động, người mua bán tài sản, người dùng dịch vụ trực tuyến.
- Hộ kinh doanh, doanh nghiệp nhỏ và vừa, freelancer: ký hợp đồng thường xuyên nhưng không có pháp chế riêng.
- Đối tác phía cung: luật sư, công ty luật, chuyên viên tư vấn (trả phí để được hiển thị và tiếp cận khách).

Insight từ khảo sát (173 người): 55,5% tuổi 18–30; 79,2% đã cần tra cứu pháp luật trong 12 tháng qua; nỗi đau chính là không biết bắt đầu từ đâu, khó hiểu thuật ngữ, thông tin rời rạc, mất 15–60 phút mỗi lần, lo AI trả lời sai và lo bảo mật. Mong muốn hàng đầu: có đường dẫn nguồn để tự kiểm chứng, được báo khi luật đổi, có mẫu và hỗ trợ soạn thảo, có tóm tắt dễ hiểu. Vì vậy giao diện phải: ngôn ngữ phổ thông, luôn có nguồn trích dẫn, luôn có chính sách bảo mật rõ ràng.

Điểm khác biệt so với đối thủ (LuatVietnam, Thư Viện Pháp Luật, Kyta của FPT):
1. Cảnh báo luật mới theo hợp đồng của chính người dùng (đối thủ chỉ theo dõi văn bản luật do người dùng tự chọn).
2. Bôi đen để hỏi ngay trên hợp đồng, như tra từ điển.
3. Tóm tắt điều khoản sử dụng của app và website trước khi bấm "Đồng ý".
4. Vòng khép kín trong một phần mềm: soạn hợp đồng, lưu, nhắc hạn, cảnh báo luật mới, kết nối luật sư.
5. Hướng tới người không chuyên, chi phí thấp.

## 3. Gói sản phẩm và giá

| Gói | Dành cho | Giá tháng | Giá 12 tháng | Quyền lợi chính |
|---|---|---|---|---|
| Free | Người dùng bình thường | 0 đ | 0 đ | Tra cứu văn bản, tin tức, hợp đồng mẫu; chatbot AI tối đa **10 câu/ngày**; không giới hạn thời gian |
| Premium | Cá nhân cần quản lý hợp đồng, hỏi đáp nhiều | 59.000 đ | 590.000 đ | Mọi thứ của Free + quản lý hợp đồng, nhắc hạn, cảnh báo luật mới theo hợp đồng, tóm tắt và bôi đen hỏi trên hợp đồng; chatbot **200 câu/ngày** |
| Doanh nghiệp | Hộ kinh doanh, SME | 199.000 đ | 1.990.000 đ | Mọi thứ của Premium + nhiều tài khoản trong một đơn vị, ưu tiên kết nối luật sư (tính năng chi tiết nhóm vẫn đang cân nhắc) |

Chính sách khuyến mãi (dự kiến, hiển thị ở trang Bảng giá):
- Free không giới hạn thời gian, không cần nhập thông tin thanh toán.
- Dùng thử Premium 7 ngày; hết hạn tự về Free, không tự thu phí.
- Gói năm chỉ trả bằng 10 tháng nhưng dùng 12 tháng (báo cáo nhóm DASTKN03, mục 8.3 và bảng 9.1): Premium 590.000 đ (khoảng 49.167 đ/tháng), Doanh nghiệp 1.990.000 đ (khoảng 165.833 đ/tháng). Giá tháng và giá năm lấy từ báo cáo; nếu báo cáo đổi thì sửa ở `plans.ts` và `backend/app/core/plans.py`.
- Giới thiệu bạn bè: cả hai bên được tặng thêm 7 ngày dùng Premium.
- Doanh nghiệp đăng ký nhiều tài khoản được giá ưu đãi theo số lượng (ví dụ từ 5 tài khoản giảm một mức). Mức giảm cụ thể chưa chốt, trên giao diện ghi "dự kiến".
- Mọi số liệu ở mục 3 (giá, hạn mức câu hỏi, số ngày dùng thử và giới thiệu, ngưỡng ưu đãi, gói quảng bá) gom vào MỘT file cấu hình duy nhất ở frontend (và backend đọc cùng giá trị) để Đức sửa; không rải số trong code.
- Phí tư vấn luật sư tính riêng theo từng vụ việc, không nằm trong các gói.

Ranh giới Free và Premium (BẢN THẢO cho demo, Đức sẽ chỉnh):
- F1 chatbot: Free 10 câu/ngày, Premium và Doanh nghiệp 200 câu/ngày.
- F2 tóm tắt: Free dùng được bằng cách **dán văn bản** (tính vào 10 lượt hỏi mỗi ngày); **tải tệp** hợp đồng (ảnh, PDF, Word) là Premium.
- F3 bôi đen hỏi trên hợp đồng: Premium.
- F4 Hợp đồng của tôi, F5 cảnh báo luật mới: Premium.
- F7 Hợp đồng mẫu: Free được xem và điền thử; **lưu vào "Hợp đồng của tôi"** là Premium.
- F8, F9, F10: Free.

Người dùng Free thấy được tính năng Premium nhưng bấm vào thì hiện màn hình mời nâng cấp (nút khoá bằng icon, không dùng cách ẩn hẳn). Khi hết 10 câu/ngày, chatbot báo còn 0 câu và gợi ý nâng cấp.

Doanh thu thứ hai: luật sư, công ty luật trả phí theo tháng (báo cáo nhóm, mục 9)
- Đăng ký hồ sơ trong danh sách gợi ý luật sư: 190.000 đ mỗi tháng.
- Ưu tiên hiển thị khi người dùng chọn đúng lĩnh vực, khu vực: 490.000 đ mỗi tháng, tính thêm.
- Vị trí quảng cáo phải gắn nhãn "Quảng cáo" rõ ràng và không được làm thay đổi nội dung trả lời của chatbot.

Thanh toán: VNPAY trên web; qua cửa hàng ứng dụng (Google Play, App Store) trên điện thoại. Trong demo, thanh toán là màn hình mô phỏng, không thu tiền thật.

## 4. Các chức năng và luồng sử dụng

Mỗi chức năng có mã F1 đến F12. Khi Đức nói "sửa luồng F3" thì chỉ sửa luồng đó. Các luồng dưới đây là bản gốc từ báo cáo; phần "Màn hình" và "Trạng thái" là gợi ý để làm giao diện, Đức sẽ chỉnh.

### F1. Chatbot pháp lý (AI pháp luật)
- Mục đích: hỏi pháp luật bằng ngôn ngữ đời thường, nhận câu trả lời dễ hiểu kèm căn cứ, hoạt động 24/7.
- Gói: Free 10 câu/ngày, Premium và Doanh nghiệp 200 câu/ngày.
- Luồng:
  1. Người dùng nhập câu hỏi hoặc chọn câu hỏi gợi ý.
  2. Hệ thống phân tích ngữ cảnh (lĩnh vực, tình huống, đối tượng).
  3. Truy xuất điều luật và văn bản liên quan từ kho dữ liệu pháp luật đã số hoá (RAG).
  4. AI tổng hợp câu trả lời chỉ dựa trên các văn bản vừa truy xuất.
  5. Hiển thị câu trả lời dễ hiểu kèm căn cứ: tên văn bản, điều khoản, đường dẫn nguồn.
  6. Gợi ý câu hỏi tiếp theo; nếu vấn đề phức tạp thì gợi ý "Hỏi luật sư" (chuyển sang F6).
- Màn hình: khung chat, bong bóng hỏi và đáp, thẻ trích dẫn điều luật bấm mở được, chip câu hỏi gợi ý, bộ đếm số câu còn lại trong ngày, nhắc "chỉ mang tính tham khảo".
- Trạng thái: đang trả lời (hiệu ứng gõ), hết lượt trong ngày (mời nâng cấp), lỗi mạng (thử lại), chưa có câu hỏi (ví dụ gợi ý).

### F2. Tóm tắt văn bản, hợp đồng, điều khoản
- Mục đích: biết mình đang đọc, ký hoặc đồng ý điều gì.
- Luồng:
  1. Người dùng dán văn bản (Free, tính vào 10 lượt hỏi mỗi ngày) hoặc tải lên ảnh, PDF, Word (Premium); loại văn bản gồm văn bản pháp luật, hợp đồng, điều khoản sử dụng.
  2. Hệ thống đọc và nhận diện loại văn bản.
  3. Tóm tắt các điểm chính: đối tượng, quyền và nghĩa vụ, thời hạn, chi phí, điều kiện chấm dứt.
  4. Nêu các điều khoản đáng chú ý (đánh dấu mức độ lưu ý).
  5. Người dùng hỏi thêm về phần chưa rõ; AI giải thích kèm căn cứ pháp lý.
- Màn hình: khu vực tải lên (kéo thả, chụp ảnh trên mobile), thẻ tóm tắt theo mục, danh sách điều khoản đáng chú ý, ô hỏi thêm.
- Trạng thái: đang đọc tài liệu (tiến trình), định dạng không hỗ trợ, tài liệu quá dài.

### F3. Bôi đen để hỏi ngay trên hợp đồng
- Gói: Premium và Doanh nghiệp.
- Mục đích: tra thuật ngữ và điều khoản như tra từ điển ngay trên văn bản, không phải chép sang chatbot khác.
- Luồng:
  1. Người dùng tải hợp đồng; hệ thống tóm tắt và nêu điểm đáng chú ý (như F2).
  2. Người dùng bôi đen thuật ngữ hoặc điều khoản cần hỏi.
  3. Hệ thống truy xuất điều luật liên quan.
  4. AI giải thích bằng ngôn ngữ dễ hiểu, trích dẫn căn cứ, chỉ ra các điều khoản liên quan với nhau.
- Màn hình: trình xem hợp đồng; bôi đen xong hiện thanh công cụ nổi ("Giải thích", "Căn cứ pháp lý", "Điều khoản liên quan") và ngăn trả lời bên cạnh (web) hoặc bảng trượt từ dưới lên (mobile); các điều khoản liên quan được tô nhẹ khi di chuột hoặc chạm.

### F4. Quản lý hợp đồng cá nhân và nhắc hạn ("Hợp đồng của tôi")
- Mục đích: lưu hợp đồng một nơi, không bỏ lỡ hạn đóng tiền, ngày đáo hạn, hết hạn, gia hạn.
- Gói: Premium và Doanh nghiệp.
- Luồng:
  1. Người dùng thêm hợp đồng bằng cách tải ảnh, PDF hoặc Word.
  2. Hệ thống tự trích xuất: tên hợp đồng, bên liên quan, hạn đóng tiền, ngày đáo hạn, ngày hết hạn, thời gian gia hạn, điều khoản quan trọng.
  3. Người dùng kiểm tra, chỉnh sửa, lưu.
  4. Hợp đồng vào danh sách; hệ thống theo dõi các mốc thời gian.
  5. Nhắc khi sắp đến hạn (mặc định trước 7 ngày và 1 ngày, người dùng cài đặt được).
  6. Khi có văn bản pháp luật mới ảnh hưởng, gửi thêm cảnh báo (chuyển sang F5).
  7. Người dùng tìm nhanh hợp đồng và hỏi AI về điều khoản trong hợp đồng.
- Đã làm thêm theo báo cáo (mục 6.1.4): thêm hợp đồng bằng dán nội dung hoặc tải tệp (.txt đọc thật, PDF/Word/ảnh dùng nội dung mẫu), tự trích xuất rồi cho kiểm tra và sửa; sửa hợp đồng, các mốc nhắc hạn, điều khoản quan trọng, nội dung, ghi chú; đánh dấu mốc đã xử lý; gia hạn; đánh dấu đã chấm dứt; xoá có xác nhận; tải về; mục "Cần xử lý" và trang Thông báo liệt kê mốc sắp đến hạn theo cài đặt nhắc (chọn trước 30, 14, 7, 3, 1 ngày; mặc định 7 và 1); tìm nhanh trong tên, bên liên quan, điều khoản; sắp xếp.
- Màn hình: danh sách hợp đồng (thẻ, lọc theo trạng thái: còn hạn, sắp hết hạn, đã hết hạn, đã chấm dứt), chi tiết hợp đồng với dòng thời gian các mốc, màn hình xác nhận thông tin vừa trích xuất, cài đặt nhắc.
- Trạng thái: chưa có hợp đồng nào (hướng dẫn thêm hợp đồng đầu tiên), trích xuất chưa chắc chắn (đánh dấu trường cần kiểm tra), Free bấm vào thì mời nâng cấp.

### F5. Cảnh báo văn bản pháp luật mới theo hợp đồng
- Mục đích: chủ động báo khi luật mới ảnh hưởng đến hợp đồng người dùng đang có. Đây là điểm khác biệt chính.
- Luồng:
  1. Hệ thống cập nhật văn bản pháp luật mới từ nguồn công khai.
  2. Đối chiếu với nội dung các hợp đồng đã lưu và lĩnh vực của người dùng.
  3. Phát hiện văn bản có thể ảnh hưởng.
  4. Gửi thông báo nêu rõ văn bản nào, tác động đến điều khoản nào, trong hợp đồng nào. Ví dụ: "Thông tư X vừa ban hành có ảnh hưởng đến Điều 5 trong hợp đồng thuê nhà của bạn".
- Màn hình: trung tâm thông báo, thẻ cảnh báo có mức độ ảnh hưởng, nút "Xem điều khoản bị ảnh hưởng" mở đúng chỗ trong hợp đồng (F3), nút "Hỏi AI về thay đổi này".
- Dữ liệu demo: dùng thông báo cố định gắn với hợp đồng thuê nhà mẫu, có nhãn "Dữ liệu minh hoạ" (không đối chiếu thật).

### F6. Hỏi đáp và đặt lịch với luật sư (Hỗ trợ pháp lý)
- Mục đích: khi vượt khả năng tự xử lý, kết nối luật sư phù hợp.
- Luồng:
  1. Người dùng chọn "Hỏi luật sư" hoặc được gợi ý từ chatbot.
  2. Hệ thống tóm tắt vấn đề và tài liệu liên quan để không phải kể lại từ đầu.
  3. Gợi ý luật sư, công ty luật theo lĩnh vực và khu vực.
  4. Người dùng xem hồ sơ và chọn luật sư.
  5. Gửi câu hỏi hoặc đặt lịch tư vấn.
  6. Luật sư trao đổi và tư vấn.
  7. Người dùng lưu nội dung tư vấn trong tài khoản.
- Màn hình: danh sách luật sư (thẻ: ảnh, lĩnh vực, khu vực, đánh giá; thẻ quảng cáo gắn nhãn "Quảng cáo"), hồ sơ luật sư, form gửi câu hỏi kèm tóm tắt tự điền, chọn ngày giờ, màn hình trao đổi.
- Hồ sơ luật sư trong demo được duyệt tự động (mô phỏng), nhưng giao diện vẫn hiện trạng thái "Chờ duyệt" rồi "Đã duyệt".
- Lưu ý: gói Doanh nghiệp được ưu tiên kết nối. Phí tư vấn tính riêng theo vụ việc.

### F7. Soạn hợp đồng từ mẫu chuẩn (Hợp đồng mẫu)
- Gói: Free xem và điền thử; lưu vào "Hợp đồng của tôi" là Premium (Free bấm lưu thì mời nâng cấp). Tên menu giữ nguyên "Hợp đồng mẫu".
- Luồng: chọn loại hợp đồng (thuê nhà, lao động, mua bán, dịch vụ...) → điền các trường chính → AI gợi ý điều khoản phù hợp và giải thích từng điều khoản → xem trước → lưu vào "Hợp đồng của tôi" (F4) hoặc tải về.
- Màn hình: thư viện mẫu có tìm kiếm và lọc theo loại; trình soạn dạng từng bước (stepper) và bản xem trước.

### F8. Tra cứu văn bản pháp luật và tra cứu hợp đồng
- Luồng: nhập từ khoá ở thanh tìm kiếm trang chủ (hoặc vào menu "Văn bản pháp luật", "Tra cứu hợp đồng" ở `/hop-dong`) → danh sách kết quả có lọc (loại văn bản, lĩnh vực, năm, hiệu lực) → mở văn bản → xem nội dung, tình trạng hiệu lực, nút "Tóm tắt" (F2) và "Hỏi AI".
- Nguồn dữ liệu: Cổng thông tin pháp luật của Chính phủ (cơ sở dữ liệu quốc gia về văn bản pháp luật). Trong demo dùng dữ liệu mẫu hoặc dữ liệu công khai đã nạp sẵn.

### F9. Tin tức pháp luật
- Trang chủ hiện các tin mới; menu "Tin tức" mở trang riêng `/tin-tuc`, bố cục tương tự phapluat.gov.vn nhưng bỏ khẩu hiệu và thanh tìm kiếm (có lọc theo chuyên mục).
- Luồng: danh sách tin → mở bài → nút "Tóm tắt bằng AI" và "Hỏi AI về tin này".

### F10. Tiện ích
- Dropdown "Tiện ích": tra cứu phạt nguội, và các tiện ích nhỏ khác nhóm sẽ bổ sung. Mỗi tiện ích là một form đơn giản và trang kết quả; trong demo dùng dữ liệu mẫu.

### F11. Tài khoản, gói và thanh toán
- Luồng đăng ký, đăng nhập (email và mật khẩu hoặc mô phỏng đăng nhập mạng xã hội). Dùng chung một trang đăng nhập và đăng ký cho cả người dùng và luật sư; khi đăng ký chọn vai trò "Người dùng" hoặc "Luật sư" (luật sư tiếp tục sang F12) → vào gói Free mặc định → xem "Bảng giá" → chọn gói và kỳ hạn (tháng hoặc 12 tháng) → màn hình thanh toán VNPAY mô phỏng → thông báo thành công, tài khoản đổi gói, hiện hạn dùng.
- Trang tài khoản: thông tin cá nhân, gói hiện tại, số câu hỏi còn lại hôm nay, cài đặt nhắc hạn, chính sách bảo mật.
- Dùng thử Premium 7 ngày cho người mới; mã giới thiệu bạn bè (mỗi bên được thêm 7 ngày Premium).

### F12. Luật sư đăng ký hồ sơ và mua gói quảng bá
- Luồng: luật sư đăng ký hồ sơ (190.000 đ mỗi tháng) → điền thông tin: họ tên, lĩnh vực, khu vực, kinh nghiệm, ảnh → hồ sơ xuất hiện trong danh sách F6 → luật sư có thể bật ưu tiên hiển thị (490.000 đ mỗi tháng, tính thêm) → xem số lượt hiển thị (mô phỏng).
- Hồ sơ và quảng cáo cần gắn nhãn rõ; quảng cáo không ảnh hưởng nội dung trả lời của chatbot.

Vòng khép kín: F7 soạn hợp đồng → F4 lưu và nhắc hạn → F5 cảnh báo luật mới → F6 luật sư khi cần.

## 5. Kênh

Hai kênh dùng chung tài khoản và dữ liệu, người dùng bắt đầu ở kênh này có thể tiếp tục ở kênh kia.
- Website (vnelaw.com.vn): kênh chính cho đầy đủ chức năng trên màn hình lớn (đọc hợp đồng dài, đối chiếu, quản lý nhiều hợp đồng). Gồm: giao diện tra cứu, khu vực tải hợp đồng và đọc tóm tắt, chatbot, "Hợp đồng của tôi", giới thiệu các gói, chính sách bảo mật, tuyên bố không thay thế tư vấn luật sư.
- Ứng dụng di động: hỏi nhanh mọi lúc mọi nơi, chụp ảnh hợp đồng giấy hoặc điều khoản để tóm tắt và bôi đen hỏi, xem danh sách hợp đồng và nhận nhắc hạn, đặt lịch tư vấn luật sư.

## 6. Sơ đồ trang và điều hướng

Header trên: logo và tên bên trái; ngày giờ hiện tại và nút "Đăng nhập" bên phải. Header dưới là menu: web là thanh ngang; mobile là nút 3 gạch mở ngăn kéo.

Menu theo thứ tự:
1. Trang chủ (F8, F9): khẩu hiệu, thanh tìm kiếm lớn, tin tức pháp luật mới.
2. Tra cứu hợp đồng (`/hop-dong`) (F8).
3. Hợp đồng mẫu (F7), nằm giữa Tra cứu hợp đồng và Văn bản pháp luật.
4. Văn bản pháp luật (dropdown) (F8).
5. AI pháp luật (F1, F2, F3).
6. Hỗ trợ pháp lý (dropdown) (F6, F12).
7. Tin tức (`/tin-tuc`) (F9).
8. Tiện ích (dropdown) (F10).
9. Giới thiệu.

Menu con (BẢN THẢO, Đức đã duyệt):
- Văn bản pháp luật: Tra cứu văn bản, Luật và Bộ luật, Nghị định, Thông tư, Văn bản mới ban hành.
- Hỗ trợ pháp lý: Hỏi luật sư, Tìm luật sư, Lịch tư vấn của tôi, Dành cho luật sư (đăng ký hồ sơ và gói quảng bá).
- Tiện ích: Tra cứu phạt nguội, Tính mức phạt giao thông, Tính thời hiệu, Từ điển pháp lý (các tiện ích khác nhóm sẽ bổ sung).
- Giới thiệu: một trang đơn, không dropdown (về VNeLaw, chính sách bảo mật, tuyên bố không thay thế tư vấn luật sư).

Các trang ngoài menu: Bảng giá (F11), Hợp đồng của tôi (F4), Thông báo (F5), Tài khoản (F11), Đăng nhập và Đăng ký (F11).

## 7. Quy tắc git (RẤT QUAN TRỌNG)

- Làm việc trên nhánh `vanduc`. Kiểm tra `git branch --show-current` trước khi sửa file.
- Nhánh Quốc là `origin/quoc` (chỉ có trên GitHub; có thể cần `git fetch --all --prune` để cập nhật, chỉ tải, không merge). Nó chứa giao diện web do Quốc làm. **Chỉ đọc**: được dùng `git branch -a`, `git log origin/quoc`, `git diff vanduc origin/quoc`, `git show origin/quoc:<đường-dẫn>`. **Tuyệt đối không** checkout để sửa, commit, push, merge, rebase, xoá hay đổi tên `origin/quoc` hoặc nhánh nào khác ngoài `vanduc`.
- Lấy file từ nhánh Quốc về: `git checkout origin/quoc -- <đường-dẫn>` chỉ ghi vào nhánh `vanduc`, và chỉ làm khi Đức yêu cầu. Không lấy `backend` từ nhánh Quốc.
- Commit nhỏ, thông điệp tiếng Việt rõ ràng. Không tự push khi chưa được yêu cầu. Không commit `node_modules`, `.env`, `venv`, khoá API.
- Không dùng `git reset --hard`, `git push --force`, `git clean -fd` khi chưa hỏi.

## 8. Cấu trúc repo và môi trường

```
tra-cuu-phap-luat/
  backend/    FastAPI + SQLite (SQLAlchemy, Alembic), venv trong backend/.venv; xem backend/README.md
  frontend/   React + Vite + TypeScript, web responsive
  mobile/     Expo + TypeScript (expo-router), xem mobile/README.md
  VNeLaw_logo.png          logo (dùng cho header, favicon, icon app)
  VNeLaw_logo_slogan.png   logo kèm slogan (dùng cho trang chủ, footer, màn hình khởi động, trang giới thiệu)
  PROGRESS.md              checklist tiến độ và "Quyết định tự chọn"
  CLAUDE.md   file này
```

Máy của Đức là Windows (PowerShell), repo ở ổ D. Dùng lệnh tương thích PowerShell, không dùng lệnh chỉ có trên Linux/macOS (ví dụ `rm -rf`, `export`).

## 9. Thương hiệu và phong cách giao diện

- Màu chủ đạo: xanh navy `#042656` và xanh emerald `#028B5F` (theo logo). Màu phụ nhẹ (nền sáng, xanh nhạt, xám trung tính) để giữ vẻ nghiêm túc, đáng tin cậy. Dùng biến CSS hoặc theme token, không rải mã màu khắp nơi.
- Logo: khiên, cán cân, cột trụ, búa. Có 2 file ở thư mục gốc repo: `VNeLaw_logo.png` (logo thường) và `VNeLaw_logo_slogan.png` (logo kèm slogan). Dùng đúng 2 file này, không tự vẽ lại hay chỉnh màu logo. Copy (không di chuyển) vào `frontend/public` hoặc `frontend/src/assets` và `mobile/assets`. Nếu cần favicon hoặc icon app thì tạo từ `VNeLaw_logo.png` (đúng tỉ lệ, không méo). Khi dựng token màu, lấy màu từ logo và đối chiếu với navy `#042656`, emerald `#028B5F`; nếu lệch thì báo Đức. Ảnh nền hero: `anhphapluat-background.jpg` (cán cân công lý), nếu chưa có file thì dùng nền màu navy tạm.
- Font: **Google Sans Flex** (dự phòng Inter hoặc Roboto, phải hỗ trợ đủ dấu tiếng Việt).
- **Không dùng emoji** (kiểu bàn phím điện thoại) ở bất cứ đâu: giao diện, thông báo, nút, nhãn, dữ liệu mẫu. Dùng **Google Material Symbols** (kiểu Rounded) cho mọi biểu tượng: web dùng gói `material-symbols` hoặc font Material Symbols; mobile dùng `@expo/vector-icons` (MaterialIcons, MaterialCommunityIcons). Kích thước và độ dày icon nhất quán.
- Ngôn ngữ giao diện: tiếng Việt có dấu đầy đủ, văn phong lịch sự, ngắn gọn, dễ hiểu với người không học luật.

## 10. Yêu cầu UI/UX (phải tối ưu)

- Mobile first, responsive thật sự (kiểm tra ở 360, 390, 768, 1024, 1440 px).
- Bố cục thoáng, phân cấp thị giác rõ (tiêu đề, mô tả, nút chính, nút phụ). Khoảng cách theo thang 4/8 px. Góc bo và bóng đổ nhẹ, nhất quán.
- Vùng bấm tối thiểu 44x44 px. Tương phản chữ đạt WCAG AA. Có trạng thái focus, hover, active, disabled, loading, rỗng và lỗi cho mọi thành phần tương tác.
- Có skeleton hoặc spinner khi tải; không để màn hình trắng; không cuộn ngang ngoài ý muốn.
- Chuyển động ngắn, mượt (150 đến 250 ms), tôn trọng `prefers-reduced-motion`.
- Mọi câu trả lời pháp lý có dòng nhắc: "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn của luật sư."
- Mỗi chỗ AI nêu căn cứ phải cho người dùng bấm xem nguồn để tự kiểm chứng (khảo sát: đây là mong muốn số 1).
- Code tách thành component nhỏ, tái sử dụng được (Header, Footer, SearchBar, NewsCard, PlanCard, LawyerCard, ChatBubble, CitationCard, ContractCard, DeadlineTimeline...).

## 11. Backend mỏng (Python)

Mục tiêu: đủ để demo, không cần hoàn hảo.
- Đã chốt: Python trong `venv`, dùng **FastAPI**; SQLAlchemy và Alembic. CSDL mặc định **SQLite**, cấu hình qua biến môi trường `DATABASE_URL` (đổi sang PostgreSQL chỉ cần sửa một dòng). Dùng `black` và `flake8`. Có trang `/docs` để xem API. `requirements.txt` chỉ giữ thứ đang dùng (không psycopg, pgvector, crawler, apscheduler cho đến khi cần).
- Lớp gọi LLM tách riêng (module riêng trong `backend/app/ai`). Hiện chưa gọi LLM thật mà trả lời mẫu; sau này gắn OpenAI hoặc Claude API chỉ cần thêm khoá trong `.env`.
- API cần có, theo chức năng: tin tức (F9); tìm văn bản và hợp đồng mẫu (F7, F8); chat hỏi đáp có trích dẫn (F1, F2, F3; trả lời mẫu, có sẵn chỗ gắn LLM khi có khoá API); hợp đồng của người dùng và nhắc hạn (F4); thông báo luật mới (F5); luật sư và đặt lịch (F6, F12); đăng nhập, gói và giới hạn số câu mỗi ngày (F11).
- Có chế độ dữ liệu mẫu (mock) để frontend và mobile chạy được khi backend chưa bật hoặc không có mạng.
- Khoá API và mật khẩu chỉ để trong `.env` (đã nằm trong `.gitignore`), không hard-code. CORS cho phép địa chỉ dev của frontend và mobile.

## 12. Frontend (web) và Mobile

- Frontend: React + Vite + TypeScript, ESLint theo `eslint.config.js` có sẵn. Mỗi mục menu là một route. Token và component nền ở `frontend/src/styles/tokens.css`, `ui.css` và `components/ui`; số liệu gói ở `frontend/src/config/plans.ts`; font icon rút gọn bằng `npm run icons`. Gọi API qua một lớp client riêng; nếu API lỗi thì dùng dữ liệu mẫu hoặc thông báo thân thiện. Giao diện ở `origin/quoc` chỉ để tham khảo nội dung, cần thiết kế lại đẹp và nhất quán.
- Mobile: Expo (React Native) + TypeScript (expo-router), thư mục `mobile/`, chạy thử bằng Expo Go. `mobile/src/shared` là bản sao từ web (`npm run sync-shared`). Làm mới hoàn toàn, cùng thương hiệu và cùng chức năng F1 đến F12 như web. Điều hướng bằng ngăn kéo (nút 3 gạch) và/hoặc tab dưới cho các mục chính. Tái sử dụng kiểu dữ liệu và lớp gọi API với web khi hợp lý.

## 13. Cách làm việc với Đức

- Đức sẽ kiểm tra và chỉnh từng luồng một. Khi Đức nêu mã luồng (ví dụ "sửa F4: thêm bước chọn hợp đồng mẫu"), chỉ sửa đúng luồng đó, cập nhật phần mô tả luồng trong file này nếu thấy cần và báo lại. Không tự ý đổi luồng, tên gói, giá hay số liệu.
- Số liệu kinh doanh (giá gói, giới hạn câu hỏi, phí luật sư) phải khớp mục 3; đây là số đã dùng trong báo cáo và bảng tài chính.
- Trước khi sửa: đọc code liên quan và hỏi lại nếu yêu cầu chưa rõ. Với việc lớn, đề xuất kế hoạch ngắn rồi làm từng bước nhỏ.
- Không cài thêm thư viện nặng khi chưa cần; khi cài thì nói rõ lý do.
- Sau mỗi bước chạy kiểm tra: `npm run lint` và `npm run build` (frontend, mobile), `black` và `flake8` (backend). Sửa hết lỗi trước khi báo xong.
- Không xoá `node_modules`, `venv` hay file của người dùng khi chưa hỏi.
- Báo cáo ngắn gọn bằng tiếng Việt: đã làm gì, chạy thế nào, còn gì chưa làm.
- Dữ liệu mẫu phải nói rõ là dữ liệu mẫu. Không bịa điều luật, số hiệu văn bản, tên luật sư hay tổ chức; nếu cần ví dụ thì dùng văn bản thật đã biết chắc hoặc ghi chú "Dữ liệu minh hoạ". Không thêm đối tác hay số liệu ngoài những gì có trong file này.

## 14. Đối tác dự kiến (để dùng đúng trong giao diện và nội dung)

Luật sư bên ngoài (tư vấn pháp lý khi phát triển app); Nhân Hòa (tên miền, hosting); Google Play và Apple App Store (phát hành); Cổng thông tin pháp luật của Chính phủ (nguồn dữ liệu pháp luật); OpenAI/ChatGPT qua API (AI hỏi đáp); VNPAY (thanh toán).

## 14b. Tài khoản demo để thử

Mật khẩu chung `12345678`. Đăng nhập bằng tên đăng nhập hoặc email.

| Tên đăng nhập | Gói | Ghi chú |
|---|---|---|
| `premium` | Premium (hạn 1 năm) | 4 hợp đồng mẫu (sắp hết hạn, còn hạn, đã hết hạn) và thông báo luật mới |
| `doanhnghiep` | Doanh nghiệp (hạn 1 năm) | Như trên, thêm quản lý thành viên trong đơn vị và ưu tiên kết nối luật sư |

Có sẵn ở backend (`python -m app.seed`) và ở chế độ không có backend (web và mobile tự nhận hai tên này). File `DATABASE.txt` ở thư mục gốc là bản xuất CSDL để theo dõi, tạo bằng `python -m app.export_db` (không in mã băm mật khẩu).

## 15. Việc cần làm sau (ghi nhận)

- Font icon web đã rút gọn (12 KB). Khi thêm icon mới hãy chạy `npm run icons` trong `frontend` (cần mạng).
- Giao diện của Quốc ở `origin/quoc` chỉ để tham khảo bố cục và nội dung; không copy màu, font, tên thương hiệu cũ hay code HTML.
- Chưa làm: gọi LLM thật (đã có lớp riêng ở `backend/app/ai/llm.py`, chưa thử vì chưa có khoá), đọc nội dung tệp hợp đồng thật (đang tạo kết quả mẫu), đồng bộ hai chiều dữ liệu người dùng giữa web, mobile và backend, thử mobile trên điện thoại thật.
- Số hiệu, mức phạt, tên luật sư, tin tức trong giao diện là dữ liệu minh hoạ có nhãn; nghị định, thông tư dùng số hiệu dạng 00/0000. Cần thay bằng nguồn thật (cổng thông tin pháp luật) khi có điều kiện.

## 16. Trạng thái triển khai (khớp với code)

Route web (`frontend/src/App.tsx`):

| Mục | Route |
|---|---|
| Trang chủ | `/` |
| Tra cứu hợp đồng (F8) | `/hop-dong` |
| Hợp đồng mẫu (F7) | `/hop-dong-mau`, `/hop-dong-mau/:id` (trình soạn 3 bước) |
| Văn bản pháp luật (F8) | `/van-ban`, `/van-ban/luat`, `/van-ban/nghi-dinh`, `/van-ban/thong-tu`, `/van-ban/moi`, chi tiết `/van-ban/xem/:id` |
| AI pháp luật (F1, F2, F3) | `/ai` (tab Hỏi đáp, Tóm tắt, Đọc hợp đồng; tham số `q`, `tab`, `contract`, `clause`) |
| Hợp đồng của tôi (F4) | `/hop-dong-cua-toi`, `/hop-dong-cua-toi/them`, `/hop-dong-cua-toi/:id` |
| Thông báo (F5) | `/thong-bao` |
| Hỗ trợ pháp lý (F6, F12) | `/ho-tro` (chuyển sang `/ho-tro/luat-su`), `/ho-tro/luat-su`, `/ho-tro/luat-su/:id`, `/ho-tro/hoi-luat-su`, `/ho-tro/lich-tu-van`, `/ho-tro/danh-cho-luat-su` |
| Tin tức (F9) | `/tin-tuc`, `/tin-tuc/:id` |
| Tiện ích (F10) | `/tien-ich`, `/tien-ich/phat-nguoi`, `/tien-ich/muc-phat`, `/tien-ich/thoi-hieu`, `/tien-ich/tu-dien` |
| Tài khoản (F11) | `/bang-gia`, `/dang-nhap`, `/dang-ky`, `/tai-khoan`, `/thanh-toan?plan=&term=` |
| Giới thiệu | `/gioi-thieu` (neo `#bao-mat`, `#tuyen-bo`) |

Mobile: tab dưới (Trang chủ, AI pháp luật, Hợp đồng, Thông báo, Tài khoản) và ngăn kéo theo menu mục 6; các màn hình khác tương ứng web (xem `mobile/README.md`).

Backend: xem `backend/README.md` (danh sách endpoint, lệnh chạy). Web và mobile tự dùng dữ liệu mẫu khi backend tắt.

Quyền theo gói đã làm đúng bảng ở mục 3 (hàm `canUse` trong `plans.ts`). Mọi chỗ mơ hồ đã tự chọn phương án và ghi ở `PROGRESS.md`, mục "Quyết định tự chọn"; Đức hãy duyệt hoặc chỉnh từng điểm.
