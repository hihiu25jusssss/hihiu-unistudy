# Kiểm kê và rà soát

Số liệu đếm bằng `tools/build-data.js` ngày 02/01/2027.

## 1. Nội dung hiện có

| Môn | Tệp | Bài học | Bài tập | Trắc nghiệm | Thẻ | Đề | Mô phỏng |
|---|---|---|---|---|---|---|---|
| Giải tích 1 | `giai-tich-1-mi1111.html` | 17 | 97 | 128 | 100 | 10 | 13 |
| Giải tích 2 | `giai-tich-2-mi1121.html` | 17 | 102 | 68 | 106 | 5 | 15 |
| Giải tích 3 | `giai-tich-3-mi1131.html` | 17 | 36 | 68 | 85 | 4 | 14 |
| Đại số | `mi1141-dai-so-2-tuan.html` | 14 | 518 | 0 | 98 | 3 | 0 |
| Xác suất thống kê | `xac-suat-thong-ke-mi2034.html` | 15 | 57 | 60 | 66 | 4 | 13 |
| Phương pháp tính | `phuong-phap-tinh-mi2044.html` | 15 | 54 | 60 | 65 | 4 | 14 |
| Vật lí 1 | `vat-ly-1-ph1014.html` | 19 | 135 | 75 | 76 | 3 | 15 |
| Vật lí 2 | `vat-ly-2-ph1024.html` | 17 | 118 | 68 | 68 | 3 | 15 |
| Tin học đại cương | `tin-hoc-dai-cuong-it1014.html` | 47 | 67 | 86 | 179 | 0 | 14 |
| Triết học Mác – Lênin | `triet-hoc-mac-lenin-ssh1111.html` | 45 | 40 câu tự luận | 92 | 128 | 0 | 0 |
| Máy điện 1 | `EE3140_May_dien_1.html` | 60 | 90 | 60 | 158 | 0 | 17 |
| Lý thuyết điều khiển | `EE3286_Ly_thuyet_dieu_khien.html` | 52 | 113 | 53 | 142 | 0 | 23 |
| **Tổng** | | **335** | **1387** + 40 tự luận | **818** | **1271** | **36** | **153** |

Các môn không có đề sẵn vẫn có phần tự tạo đề trong trang môn hoặc ở mục Luyện thi.

## 2. Kiến trúc

Web tĩnh, không có bước build. Mỗi môn là một tệp HTML tự chứa nội dung. Có 4 họ trang, mỗi họ lưu tiến độ theo một kiểu:

| Họ | Môn | Khóa localStorage |
|---|---|---|
| Toán | GT1, GT2, GT3, XS, PPT | `<mã môn>_completed_v1`, `_bttk_v1`, `_fc_v1`, `_exam_best_v1`… |
| Đại số | ĐS | `mi1141_progress_v1`, `mi1141_sprint_v1`, `mi1141_fc_v1` |
| Vật lí | VL1, VL2 | `ph-PH1014`, `ph-PH1024` |
| Màn xếp chồng | IT, Triết, MĐ1, ĐK | `study-it1014`, `study-ssh1111`, `study-ee3140`, `study-ee3286` |

`assets/nen-1/kho.js` đọc và ghi đúng các khóa này, nên trang chung và trang môn dùng chung một tiến độ, không phải chuyển đổi dữ liệu cũ.

## 3. Vấn đề tìm thấy trước khi nâng cấp

| Vấn đề | Xử lý |
|---|---|
| Trang chủ chỉ là danh sách môn | Đã làm bảng điều khiển và 8 mục điều hướng |
| Mỗi họ trang có một cách tính lịch thẻ riêng | Đã dùng chung FSRS-6, giữ lịch cũ |
| Mỗi môn thi một kiểu, chưa có chỗ luyện thi và xem lịch sử chung | Đã làm mục Luyện thi, có tự lưu và mở lại |
| Ghi chú, tô đậm, đánh dấu, vị trí đọc chưa có ở mọi môn | Đã thêm bằng một tệp chung |
| Một công thức Giải tích 1 hỏng vì thiếu dấu `\` | Đã sửa |
| Ô chọn và thanh trượt mô phỏng tràn màn hình điện thoại ở 5 môn Toán | Đã sửa |
| Đại số tràn ngang 17 px ở 320 px | Đã sửa |
| Bộ vẽ công thức nặng chạy ngay lúc mở môn Toán | Đã lùi tới khi cần |
| 6 môn thiếu mô tả trang, 7 môn thiếu biểu tượng tab | Đã thêm |

## 4. Mã còn trùng

Mã giao diện của 5 môn Toán gần giống nhau và nằm trong từng tệp; 4 môn họ màn xếp chồng cũng vậy. Chưa tách ra vì rủi ro hỏng cao hơn lợi ích trước mắt. Xem ROADMAP.md.

## 5. Rà soát nội dung

**Kiểm tra tự động, không thấy lỗi:** mỗi câu trắc nghiệm có đúng một đáp án đúng, không có lựa chọn trùng, không có câu trùng, câu nào cũng có giải thích; không có thẻ rỗng hay thẻ trùng mặt trước; câu hỏi và thẻ đều gắn vào bài có thật.

Kiểm tra này chỉ bắt lỗi về dạng, **không xác nhận kiến thức đúng**.

**Cần người học hoặc giảng viên đối chiếu, chưa tự sửa:**

| Môn | Nội dung | Lý do |
|---|---|---|
| Lý thuyết điều khiển | Khoảng 80 mục trong lần đối chiếu trước không tìm thấy trong tài liệu gốc | Chưa xác minh |
| Lý thuyết điều khiển | Hệ số Ziegler–Nichols: trang ghi 0,85T, giáo trình ghi 0,83T | Hai nguồn khác nhau |
| Triết học | Thang điểm từng ý và dạng đề 6 + 4 điểm | Tự chia, không phải đáp án của giảng viên |
| Triết học | Các ý có nhãn "tham khảo" | Lấy ngoài giáo trình chính thức |
| Giải tích, XS, PPT | Các đề ghi "tự soạn" | Không phải đề thi thật của trường |

**Thiếu dữ liệu:** 5 môn Toán chưa phân độ khó cho bài tập. Đại số chưa có trắc nghiệm. Một số bài lý thuyết của IT (11), MĐ1 (10) và ĐK (3) không có bài tập riêng.
