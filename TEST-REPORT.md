# Kết quả kiểm thử

Ngày 02/01/2027, trên máy chủ thử nghiệm, Chromium (Playwright). Đây **không phải** kết quả đo trên trang GitHub Pages thật.

## Lighthouse (giả lập điện thoại)

| Trang | Hiệu năng | Trợ năng | Cách làm tốt | SEO | Hiện nội dung chính (LCP) |
|---|---|---|---|---|---|
| Trang chủ | 100 | 100 | 100 | 100 | 1,1 giây |
| Thống kê | 100 | 100 | 100 | 100 | 1,1 giây |
| Giải tích 1 | 95 | 100 | 100 | 100 | 2,7 giây |
| Giải tích 2 | 100 | 100 | 100 | 100 | 1,4 giây |
| Giải tích 3 | 100 | 100 | 100 | 100 | 1,2 giây |
| **Đại số** | **89** | 100 | 100 | 100 | 3,0 giây |
| Xác suất thống kê | 100 | 100 | 100 | 100 | 1,2 giây |
| Phương pháp tính | 99 | 100 | 100 | 100 | 1,2 giây |
| Vật lí 1 | 96 | 100 | 100 | 100 | 2,2 giây |
| Vật lí 2 | 96 | 100 | 100 | 100 | 2,2 giây |
| Tin học đại cương | 100 | 100 | 100 | 100 | 1,5 giây |
| Triết học | 100 | 100 | 100 | 100 | 1,4 giây |
| Máy điện 1 | 100 | 100 | 100 | 100 | 1,4 giây |
| Lý thuyết điều khiển | 99 | 100 | 100 | 100 | 1,7 giây |

Mục tiêu hiệu năng từ 90: **Đại số chưa đạt**, đo lại 3 lần đều 89, vì file nặng (khoảng 450 KB sau khi nén). Trước khi tối ưu, Giải tích 2 và 3 được 64, Giải tích 1 được 71, Đại số 78.

Điểm đo ở màn hình đầu của mỗi trang, không đo từng bài học.

## Chức năng

| Việc kiểm tra | Kết quả |
|---|---|
| Mở mọi bài, mô phỏng, đề và 14 bài tập mỗi môn bằng link trực tiếp (12 môn) | Không lỗi mã, không có công thức thô, đúng đích |
| 9354 công thức | Không còn công thức lỗi |
| 28 màn trang chung ở 320, 375, 430, 768, 1024, 1440 px và màn ngang 844×390 | Không tràn, không lỗi mã |
| Trợ năng (axe) ở 20 màn trang chung, sáng và tối | 0 lỗi |
| Trợ năng (axe) ở một bài mỗi môn | 0 lỗi |
| Công cụ đọc ở cả 12 môn: mục lục, ghi chú, tô đậm, vị trí, bài sau | Đạt |
| Học khi mất mạng, gỡ và tải lại một môn, báo bản mới | 19/19 đạt |
| Tải lại trang giữa lúc thi, hết giờ tự nộp, tự chấm | Đạt |
| Xuất, nạp, gộp dữ liệu; tệp sao lưu kiểu cũ | Đạt |
| Nạp 4 tệp hỏng hoặc có dữ liệu lạ | Bị từ chối, dữ liệu cũ nguyên vẹn |
| Nhập đoạn mã HTML vào ô tìm, ghi chú, thẻ tự tạo | Hiện như chữ thường, không chạy |
| Link cũ (`chuyen-nganh/…`, `index.html#lesson-05`) | Chuyển đúng trang |
| Lịch thẻ so với thư viện `ts-fsrs` 5.4.2 | Khớp |

## Chưa kiểm tra
- iPhone, Android, Chromebook thật; Safari, Firefox và Edge.
- Trình đọc màn hình thật (mới dùng công cụ tự động).
- Tính đúng của kiến thức; xem danh sách cần đối chiếu trong AUDIT.md.
