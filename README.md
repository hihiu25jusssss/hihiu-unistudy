# Tài liệu học tập

Một web cho 12 học phần: https://hihiu25jusssss.github.io/hihiu-unistudy/

- `index.html`: menu chung, tìm bài, thẻ cần ôn, sao lưu tiến độ.
- Mỗi học phần là một file HTML ở thư mục gốc.
- `assets/`: MathJax, KaTeX, phông chữ, ảnh dùng chung, và `tim.json` (danh sách bài cho ô tìm kiếm).
- `assets/diem-luu.js`: phần Điểm lưu dùng chung cho Vật lí, Tin học, Triết học và Chuyên ngành (các môn Toán có sẵn trong file). File trong `assets/` được giữ lâu trên máy người học, nên khi sửa hãy đổi tên file.
- `sw.js`: lưu trang vào máy để mở nhanh và học khi không có mạng. Sau khi cập nhật một file, máy đã từng mở web sẽ nhận bản mới ở lần mở kế tiếp.
- `chuyen-nganh/`: chỉ còn trang chuyển hướng cho link cũ.
- `.claude/skills/`: 4 skill cho Claude Code khi sửa web. `improve-animations`, `mobile-native`, `break-ui` lấy từ `emilkowalski/skills` (bản 3ee2f06); `accessibility` lấy từ `addyosmani/web-quality-skills` (bản afa8da9). Đều theo giấy phép MIT.

Khi thêm môn: thêm một dòng vào danh sách `G` trong `index.html` và một mục trong `assets/tim.json`.

Thư viện kèm theo giữ nguyên giấy phép: MathJax (Apache 2.0), KaTeX (MIT), JetBrains Mono (OFL).
