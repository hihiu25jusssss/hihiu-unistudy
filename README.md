# Tài liệu học tập

Một web cho 12 học phần: https://hihiu25jusssss.github.io/hihiu-unistudy/

- `index.html`: trang chung (bảng điều khiển, kế hoạch, luyện thi, ôn tập, tra cứu, thống kê, cài đặt).
- Mỗi học phần là một file HTML ở thư mục gốc, chứa toàn bộ nội dung của môn.
- `assets/nen-1/`: mã dùng chung. `hub*.js` là các mục của trang chung, `kho.js` đọc và ghi tiến độ, `lich.js` tính lịch thẻ, `ban-hoc.js` là công cụ đọc trong 12 môn, `mo-phong.js` là mô phỏng chung.
- `assets/data-1/`: dữ liệu trích từ các file môn học. Không sửa tay.
- `assets/tim.json`: danh sách bài cho ô tìm kiếm và các mục của trang chung; thêm bài hay môn thì thêm vào đây.
- `assets/diem-luu.js`: phần Điểm lưu cho Vật lí, Tin học, Triết học và Chuyên ngành.
- `sw.js`: lưu trang vào máy để mở nhanh và học khi mất mạng.
- `tools/`: `build-data.js` trích lại dữ liệu, `test-lich.js` kiểm tra lịch thẻ.
- `chuyen-nganh/`: trang chuyển hướng cho link cũ.
- `.claude/skills/`: 4 skill cho Claude Code khi sửa web. `improve-animations`, `mobile-native`, `break-ui` lấy từ `emilkowalski/skills` (bản 3ee2f06); `accessibility` lấy từ `addyosmani/web-quality-skills` (bản afa8da9). Đều theo giấy phép MIT.

Xem thêm: [AUDIT.md](AUDIT.md), [ROADMAP.md](ROADMAP.md), [CHANGELOG.md](CHANGELOG.md), [TEST-REPORT.md](TEST-REPORT.md).

## Bảo trì

**Chạy thử:** `python3 -m http.server 8000`, mở `http://localhost:8000/`.

**Sửa nội dung một môn:**
1. Sửa file HTML của môn.
2. Chạy `node tools/build-data.js` (cần Playwright và Chromium).
3. Nếu `assets/data-1/` thay đổi, làm bước dưới đây.

**Sửa tệp trong `assets/nen-1/` hoặc `assets/data-1/`:** máy người học giữ các tệp này lâu dài. Đổi tên thư mục thành `nen-2` hoặc `data-2` rồi sửa mọi chỗ trỏ tới (`grep -rn "nen-1\|data-1" *.html sw.js assets/nen-* tools`). Không đổi tên thì máy đã mở web sẽ không nhận bản mới. Ảnh, CSS và JS khác trong `assets/` cũng vậy: đổi tên tệp khi sửa.

**Thêm một môn:** thêm vào danh sách `MON` trong `kho.js` và `FILES` trong `build-data.js`, thêm link trong phần `<noscript>` của `index.html`, chèn ba script `lich.js`, `kho.js`, `ban-hoc.js` vào file môn.

**Dữ liệu người học** chỉ nằm trong trình duyệt. Không đổi tên khóa localStorage đang dùng (danh sách ở AUDIT.md), và không đổi mã bài, mã thẻ, mã câu hỏi.

Thư viện kèm theo giữ nguyên giấy phép: MathJax (Apache 2.0), KaTeX (MIT), JetBrains Mono (OFL).
