# Bàn Mintun

Bàn làm việc cá nhân: mở nhanh mọi web, việc, ghi chú dạng khối, thói quen, lịch, và số liệu đăng bài, quảng cáo trong ngày.
Chạy tại https://minhtuanng28.github.io/hsk2/ban/.

- Thuần HTML, CSS, JavaScript, không cần dựng. Mỗi tệp trong `js/` là một phần: `board` bàn và kéo thả, `widgets` các thẻ, `tasks` việc, `notes` ghi chú, `stats` và `data` số liệu và gợi ý, `motion` chuyển động, `store` và `cloud` lưu và đồng bộ.
- Dữ liệu nằm ở trường `ban` trong tài liệu `users/{uid}` (Firebase), dùng chung tài khoản với Học viện, HSK, Nhịp sống. Link riêng và địa chỉ Trạm số liệu nằm trong tài khoản, không có trong mã.
- Chỉ Gmail của chủ mở được bàn (`js/cloud.js`, mã băm email). `?demo` là bản dữ liệu bịa, chỉ chạy trên localhost.
- Số liệu đi qua một Apps Script chỉ đọc, xem `tools/tram-so-lieu/HUONG-DAN.md`.
- **Trước khi đưa bản mới lên, chạy `node ban/tools/dong-goi.mjs`** để máy đã cài app nhận bản mới.
- Chữ: máy Apple dùng San Francisco có sẵn, máy khác dùng Inter (SIL OFL, `fonts/OFL.txt`).
