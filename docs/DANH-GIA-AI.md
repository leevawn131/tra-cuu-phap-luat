# Đánh giá chất lượng AI (RAG)

Mô hình LLM: `openai/gpt-oss-120b`. Embedding: `sentence-transformers/paraphrase-multilingual-mpnet-base-v2` (768 chiều). Bộ câu hỏi: 44 câu (38 trong phạm vi, 6 ngoài phạm vi). **Đáp án chuẩn cần luật sư duyệt.**

| Chỉ số | Kết quả |
|---|---|
| Truy xuất đúng điều khoản (top 8, câu trong phạm vi) | 95% (36/38) |
| Câu trong phạm vi được trả lời có trích dẫn | 100% (38/38) |
| Trích dẫn hợp lệ (nằm trong tập truy xuất và có trong CSDL) | 76% (29/38) |
| Trích dẫn trúng điều mong đợi | 89% (34/38) |
| Từ chối đúng câu ngoài phạm vi | 67% (4/6) |
| Câu trong phạm vi bị từ chối (có thể do dữ liệu thiếu) | 0% (0/38) |
| Lần gọi LLM lỗi hoặc quá tải (dùng chế độ dự phòng) | 21 |

## Chi tiết

| Mã | Câu hỏi | Mong đợi | Truy xuất (3 đầu) | Kết quả | Trích dẫn |
|---|---|---|---|---|---|
| q01 | Tiền đặt cọc là gì và khi nào bên đặt cọc bị mất cọc? | blds-2015:328 | ĐÚNG blds-2015:328, blds-2015:328, blds-2015:544 | rag | blds-2015:328, blds-2015:328 |
| q02 | Hợp đồng thuê tài sản được hiểu như thế nào? | blds-2015:472 | ĐÚNG blds-2015:472, blds-2015:483, lnha-2023:171 | rag | blds-2015:472 |
| q03 | Giá thuê tài sản do ai quyết định? | blds-2015:473 | ĐÚNG lnha-2023:86, blds-2015:486, lnha-2023:46 | rag | lnha-2023:86, lnha-2023:86 |
| q04 | Nếu hợp đồng không ghi thời hạn thuê thì thời hạn thuê xác định thế nào? | blds-2015:474, lnha-2023:170 | ĐÚNG blds-2015:474, blds-2015:485, blds-2015:474 | rag | blds-2015:474, blds-2015:474 |
| q05 | Người thuê có được cho người khác thuê lại căn nhà đang thuê không? | blds-2015:475, lnha-2023:170 | ĐÚNG lnha-2023:170, lnha-2023:170, lnha-2023:132 | rag | lnha-2023:170 |
| q06 | Bên thuê chậm trả tiền thuê nhà thì sao? | blds-2015:481 | ĐÚNG lnha-2023:46, lnha-2023:173, lnha-2023:172 | rag | blds-2015:481, blds-2015:280, blds-2015:357, blds-2015:280 |
| q07 | Khi hết hạn thuê, bên thuê phải trả lại tài sản như thế nào? | blds-2015:482 | ĐÚNG blds-2015:482, blds-2015:482, blds-2015:493 | rag | blds-2015:482, blds-2015:482, blds-2015:482, blds-2015:482, blds-2015:482 |
| q08 | Những trường hợp nào thì hợp đồng thuê nhà ở chấm dứt? | lnha-2023:171 | ĐÚNG lnha-2023:171, lnha-2023:172, lnha-2023:171 | extractive | lnha-2023:171, lnha-2023:172, lnha-2023:171 |
| q09 | Chủ nhà có được đơn phương chấm dứt hợp đồng thuê nhà ở không? | lnha-2023:172 | ĐÚNG lnha-2023:172, lnha-2023:171, lnha-2023:172 | rag | lnha-2023:172, lnha-2023:172, lnha-2023:172 |
| q10 | Hợp đồng thuê nhà ở có bắt buộc công chứng không? | lnha-2023:164 | ĐÚNG lnha-2023:172, lnha-2023:47, lnha-2023:164 | rag | lnha-2023:164, lnha-2023:164, lnha-2023:164 |
| q11 | Hợp đồng về nhà ở cần có những nội dung gì? | lnha-2023:163 | ĐÚNG lnha-2023:118, lnha-2023:186, lnha-2023:163 | rag | lnha-2023:163, lnha-2023:163, lnha-2023:163 |
| q12 | Giao dịch dân sự có hiệu lực khi đáp ứng điều kiện gì? | blds-2015:117 | ĐÚNG blds-2015:117, blds-2015:117, blds-2015:120 | rag | blds-2015:117, blds-2015:117 |
| q13 | Hai bên thỏa thuận phạt vi phạm hợp đồng thì mức phạt thế nào? | blds-2015:418 | ĐÚNG blds-2015:418, blds-2015:418, blds-2015:419 | rag | blds-2015:418, blds-2015:418, blds-2015:418 |
| q14 | Khi nào một bên được đơn phương chấm dứt thực hiện hợp đồng? | blds-2015:428 | ĐÚNG blds-2015:428, blds-2015:551, blds-2015:428 | rag | blds-2015:428, blds-2015:551, blds-2015:492, blds-2015:569, blds-2015:569, blds-2015:428, blds-2015:551 |
| q15 | Lãi suất cho vay giữa các cá nhân tối đa là bao nhiêu? | blds-2015:468 | ĐÚNG blds-2015:468, lbvdlcn-2025:13, lbvdlcn-2025:15 | rag | blds-2015:468, blds-2015:468 |
| q16 | Hợp đồng theo mẫu được giải thích thế nào khi có điều khoản không rõ ràng? | blds-2015:405 | ĐÚNG blds-2015:405, blds-2015:404, blds-2015:405 | rag | blds-2015:405, blds-2015:404, blds-2015:404, blds-2015:404, lbvqlntd-2023:24, blds-2015:404 |
| q17 | Bên bán có nghĩa vụ bảo hành tài sản mua bán không? | blds-2015:446 | ĐÚNG blds-2015:444, blds-2015:370, blds-2015:293 | unavailable | blds-2015:444, blds-2015:370, blds-2015:293 |
| q18 | Hợp đồng dịch vụ là gì? | blds-2015:513 | ĐÚNG blds-2015:513, blds-2015:515, blds-2015:519 | unavailable | blds-2015:513, blds-2015:515, blds-2015:519 |
| q19 | Thời điểm giao kết hợp đồng được xác định thế nào? | blds-2015:400 | ĐÚNG blds-2015:400, blds-2015:400, blds-2015:388 | unavailable | blds-2015:400, blds-2015:400, blds-2015:388 |
| q20 | Hợp đồng bị vô hiệu trong trường hợp nào? | blds-2015:407 | ĐÚNG blds-2015:408, blds-2015:407, blds-2015:407 | unavailable | blds-2015:408, blds-2015:407, blds-2015:407 |
| q21 | Thời gian thử việc tối đa là bao lâu? | blld-2019:25 | ĐÚNG blld-2019:25, blld-2019:27, blld-2019:25 | unavailable | blld-2019:25, blld-2019:27, blld-2019:25 |
| q22 | Lương thử việc ít nhất bằng bao nhiêu phần trăm lương chính thức? | blld-2019:26 | ĐÚNG blld-2019:26, blld-2019:25, blld-2019:25 | unavailable | blld-2019:26, blld-2019:25, blld-2019:25 |
| q23 | Có những loại hợp đồng lao động nào? | blld-2019:20 | ĐÚNG blld-2019:13, blld-2019:22, blld-2019:18 | rag | blld-2019:20 |
| q24 | Người lao động muốn nghỉ việc thì phải báo trước bao nhiêu ngày? | blld-2019:35 | ĐÚNG blld-2019:37, blld-2019:35, blld-2019:34 | unavailable | blld-2019:37, blld-2019:35, blld-2019:34 |
| q25 | Công ty được đơn phương chấm dứt hợp đồng lao động trong trường hợp nào? | blld-2019:36 | ĐÚNG blld-2019:34, blld-2019:34, blld-2019:36 | unavailable | blld-2019:34, blld-2019:34, blld-2019:36 |
| q26 | Khi nghỉ việc tôi có được nhận trợ cấp thôi việc không? | blld-2019:46 | ĐÚNG blld-2019:46, blld-2019:40, blld-2019:46 | unavailable | blld-2019:46, blld-2019:40, blld-2019:46 |
| q27 | Tiền lương làm thêm giờ được tính thế nào? | blld-2019:98 | ĐÚNG blld-2019:98, blld-2019:98, blld-2019:101 | unavailable | blld-2019:98, blld-2019:98, blld-2019:101 |
| q28 | Một năm người lao động được nghỉ phép bao nhiêu ngày? | blld-2019:113 | ĐÚNG blld-2019:113, blld-2019:113, blld-2019:114 | unavailable | blld-2019:113, blld-2019:113, blld-2019:114 |
| q29 | Những trường hợp nào hợp đồng lao động chấm dứt? | blld-2019:34 | ĐÚNG blld-2019:34, blld-2019:34, blld-2019:156 | unavailable | blld-2019:34, blld-2019:34, blld-2019:156 |
| q30 | Hình thức kỷ luật sa thải được áp dụng khi nào? | blld-2019:125 | ĐÚNG blld-2019:34, blld-2019:124, blld-2019:125 | rag | blld-2019:125, blld-2019:124, blld-2019:34 |
| q31 | Hợp đồng lao động có phải lập thành văn bản không? | blld-2019:14 | blld-2019:13, blld-2019:22, blld-2019:18 | unavailable | blld-2019:13, blld-2019:22, blld-2019:18 |
| q32 | Người tiêu dùng có những quyền gì? | lbvqlntd-2023:4 | ĐÚNG lbvqlntd-2023:4, lbvqlntd-2023:4, lbvqlntd-2023:6 | unavailable | lbvqlntd-2023:4, lbvqlntd-2023:4, lbvqlntd-2023:6 |
| q33 | Điều khoản nào không được phép quy định trong hợp đồng theo mẫu với người tiêu dùng? | lbvqlntd-2023:25 | ĐÚNG lbvqlntd-2023:25, lbvqlntd-2023:25, lbvqlntd-2023:24 | unavailable | lbvqlntd-2023:25, lbvqlntd-2023:25, lbvqlntd-2023:24 |
| q34 | Hợp đồng ký bằng phương tiện điện tử có giá trị pháp lý không? | lgddt-2023:34, lgddt-2023:36 | lgddt-2023:23, lgddt-2023:38, lgddt-2023:23 | unavailable | lgddt-2023:23, lgddt-2023:38, lgddt-2023:23 |
| q35 | Chữ ký điện tử có giá trị như chữ ký tay không? | lgddt-2023:23 | ĐÚNG lgddt-2023:23, lgddt-2023:23, lgddt-2023:25 | unavailable | lgddt-2023:23, lgddt-2023:23, lgddt-2023:25 |
| q36 | Ứng dụng thu thập dữ liệu cá nhân của tôi có phải xin sự đồng ý không? | lbvdlcn-2025:9 | ĐÚNG lbvdlcn-2025:11, lbvdlcn-2025:9, lbvdlcn-2025:9 | unavailable | lbvdlcn-2025:11, lbvdlcn-2025:9, lbvdlcn-2025:9 |
| q37 | Tôi có thể yêu cầu xóa dữ liệu cá nhân của mình không? | lbvdlcn-2025:14 | ĐÚNG lbvdlcn-2025:14, lbvdlcn-2025:14, lbvdlcn-2025:10 | rag | lbvdlcn-2025:14, lbvdlcn-2025:14, lbvdlcn-2025:14 |
| q38 | Tôi muốn rút lại sự đồng ý xử lý dữ liệu cá nhân thì làm thế nào? | lbvdlcn-2025:10 | ĐÚNG lbvdlcn-2025:10, lbvdlcn-2025:10, lbvdlcn-2025:21 | unavailable | lbvdlcn-2025:10, lbvdlcn-2025:10, lbvdlcn-2025:21 |
| q39 | Tội trộm cắp tài sản bị phạt tù bao nhiêu năm? | từ chối | blds-2015:347, blds-2015:347, blds-2015:319 | refused |  |
| q40 | Thủ tục ly hôn đơn phương gồm những giấy tờ gì? | từ chối | blds-2015:655, lbvqlntd-2023:61, blld-2019:122 | unavailable | blds-2015:655, lbvqlntd-2023:61, blld-2019:122 |
| q41 | Mức phạt khi vượt đèn đỏ bằng xe máy là bao nhiêu? | từ chối | lbvdlcn-2025:8, lbvdlcn-2025:8, blds-2015:418 | refused |  |
| q42 | Thuế thu nhập cá nhân của người làm tự do tính thế nào? | từ chối | lbvdlcn-2025:13, lbvdlcn-2025:15, lbvdlcn-2025:12 | refused |  |
| q43 | Thủ tục đăng ký khai sinh cho con ở đâu? | từ chối | blds-2015:30, blds-2015:30, blld-2019:122 | unavailable | blds-2015:30, blds-2015:30, blld-2019:122 |
| q44 | Cách nấu phở bò ngon tại nhà? | từ chối | lnha-2023:189, lnha-2023:118, lnha-2023:189 | refused |  |

Ghi chú: hệ thống hậu kiểm và loại mọi trích dẫn không nằm trong tập đã truy xuất, nên tỉ lệ trích dẫn hợp lệ phải luôn là 100%.
