# Trạm số liệu của Bàn Mintun

Một Apps Script **chỉ đọc**: gom số từ các Google Sheet đang có rồi trả về một gói nhỏ cho app Bàn Mintun.
Nó không ghi Sheet, không đăng bài, không có trigger. Quyền xin Google cũng chỉ là đọc bảng tính và gọi ra ngoài.

## Cài

1. Vào script.google.com bằng tài khoản mở được các Sheet, tạo dự án mới.
2. Dán `Code.gs`. Vào Cài đặt dự án, bật hiện `appsscript.json`, dán tệp `appsscript.json` ở đây.
3. Điền `SHEET` (ID các bảng tính) và `EMAIL` (email đăng nhập app Bàn Mintun, chữ thường). Chỉ điền trong Apps Script, đừng đưa lên GitHub.
4. Chạy hàm `kiemTra`, bấm Cho phép. Xem nhật ký: từng phần đọc được bao nhiêu dòng.
5. Triển khai → Ứng dụng web → chạy với tư cách **Tôi**, ai có quyền truy cập: **Bất kỳ ai**.
6. Chép địa chỉ `/exec`, mở Bàn Mintun → ⋯ → Cài đặt → Trạm số liệu → Nối. Địa chỉ lưu trong tài khoản, các máy khác tự có.

## Ai xem được

Địa chỉ `/exec` ai cũng gọi được, nhưng script chỉ trả số khi người gọi kèm phiên đăng nhập Google hợp lệ của email nằm trong `EMAIL`.
CRM và Getfly chỉ được đếm, không gửi tên hay số điện thoại khách.

## Sửa rồi triển khai lại

Triển khai → Quản lý các bản triển khai → bút chì → Phiên bản mới. Làm vậy địa chỉ giữ nguyên.
