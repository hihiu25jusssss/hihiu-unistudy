# Lộ trình

## Đã xong
Xem CHANGELOG.md.

## Nên làm tiếp
1. **Phân độ khó cho bài tập 5 môn Toán.** Khi có, bộ lọc và kế hoạch sẽ chọn bài sát sức hơn.
2. **Trắc nghiệm cho Đại số**, lấy từ tài liệu của trường.
3. **Đối chiếu các mục nghi ngờ** trong AUDIT.md.
4. **Tách mã giao diện chung** của 5 môn Toán, rồi tới 4 môn họ màn xếp chồng. Làm từng môn, so từng bài trước và sau.
5. **Thử trên máy thật:** iPhone (Safari), Android, Chromebook, Firefox.

## Cần máy chủ: đồng bộ nhiều thiết bị
Hiện mọi dữ liệu nằm trong trình duyệt; đổi máy thì xuất và nạp tệp JSON. Muốn tự đồng bộ cần có đăng nhập, cơ sở dữ liệu và quy định về dữ liệu cá nhân. Phần gộp dữ liệu (`merge` trong `kho.js`) dùng lại được.

## Cần máy chủ: trợ lý AI
Hiện **không có** tính năng AI nào trên web.

GitHub Pages chỉ phục vụ tệp tĩnh. Đặt khóa API trong trang thì ai cũng lấy được, nên bắt buộc có máy chủ trung gian.

```
Trang môn học ──(đoạn bài đang đọc + câu hỏi)──▶ Máy chủ nhỏ ──▶ API của mô hình
                                                 giữ khóa, giới hạn lượt, lọc đầu vào
```

- **Nguồn trả lời:** `assets/data-1/<môn>.json` và nội dung bài đang mở. Câu trả lời phải dẫn tới bài; không tìm thấy trong tài liệu thì nói rõ.
- **Giao diện:** thêm một mục vào bảng Công cụ của `ban-hoc.js`, vốn đã biết bài đang mở và đoạn đang chọn.
- **Theo thứ tự:** giải thích đoạn đang chọn, gợi ý từng bước, phân tích câu sai, sinh câu luyện tập có nhãn "do AI soạn, chưa kiểm".
- **Riêng tư:** chỉ gửi đoạn người học chọn, không gửi tiến độ hay ghi chú nếu chưa được đồng ý.
- **Trước khi làm cần quyết:** nơi đặt máy chủ, chi phí mỗi tháng, giới hạn lượt dùng, ai được dùng.
