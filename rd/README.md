# Phòng R&D của Học viện

[Mở phòng trên bản đồ](https://minhtuanng28.github.io/hsk2/academy/?room=rd) · [Mở ứng dụng độc lập](https://minhtuanng28.github.io/hsk2/rd/)

## Thử ngay trên web

1. Mở OpenAlex, nhập `AI video editing` rồi bấm **Chạy thử**. OpenAlex trả về tài liệu học thuật, có thể giới hạn số lượt truy cập.
2. Đọc nguồn, ghi nhận xét rồi **Lưu vào sổ** hoặc **Tải .md**. Nút **Tạo Tin Video** chuyển riêng chủ đề qua URL. Không dùng thông tin nhạy cảm làm chủ đề.
3. Để tìm tin mới, nhập câu hỏi rồi chọn **Tìm trên Perplexity**. Trang Perplexity mở riêng. Câu trả lời tự động trong phòng cần API Sonar.

Sổ lưu tối đa 20 bản gần nhất trong bộ nhớ trình duyệt. Bản trên máy và GitHub Pages có sổ riêng. Hãy tải tệp trước khi xóa dữ liệu trình duyệt hoặc đổi máy. Kiểm tra nguồn trước khi sử dụng nội dung do AI tạo.

## Cài kết nối trên Mac

Dùng Terminal với [Node.js 24 LTS](https://nodejs.org/) và Git. Nếu đã có repo, cập nhật nhánh main rồi mở thư mục rd. Nếu chưa có, chạy hai dòng này trong thư mục bạn chọn.

```sh
git clone https://github.com/minhtuanng28/hsk2.git
cd hsk2/rd
```

Trong thư mục rd, chạy lần lượt

```sh
npm ci
npm run browser
npm start
```

Mở [R&D trên máy](http://127.0.0.1:4317/) bằng cùng máy đang chạy Terminal. Chọn Playwright → R&D trên máy → Chạy thử. Dừng máy chủ bằng Control + C. Nếu chỉ dùng bốn API, có thể bỏ qua cài trình duyệt và chạy trực tiếp `node --env-file-if-exists=.env server.mjs`.

## Thêm từng dịch vụ khi cần

Tạo tệp `.env` trong thư mục rd **trên máy cá nhân**, chỉ điền các dòng cần dùng. Khởi động lại máy chủ và tải lại trang sau khi sửa. Không nhập khóa vào GitHub, ghi chú hay cửa sổ chat. Không đưa thư mục có tệp khóa lên máy chủ web.

```dotenv
PERPLEXITY_API_KEY=
FIRECRAWL_API_KEY=
POSTHOG_PERSONAL_KEY=
POSTHOG_PROJECT_ID=
POSTHOG_REGION=us
COMPOSIO_API_KEY=
```

| Công cụ | Phạm vi bản này |
| --- | --- |
| [Perplexity](https://docs.perplexity.ai/) | Sonar tìm và tổng hợp câu trả lời theo câu hỏi, kèm nguồn nếu có. |
| [Firecrawl](https://docs.firecrawl.dev/) | Gửi một URL HTTPS công khai tới Firecrawl. Trả về nhận diện và trích đoạn Markdown nếu trang hỗ trợ. Không nhập URL riêng tư, có chữ ký hoặc cần đăng nhập. |
| [PostHog](https://posthog.com/docs/api) | Dùng khóa cá nhân chỉ có quyền đọc truy vấn cho dự án, ID dự án dạng số và khu vực us hoặc eu. Xem 25 loại sự kiện trong 7 ngày, ưu tiên lượt xem và ngoại lệ. Không tự gắn mã theo dõi. Để đo mất khách cần định nghĩa sự kiện từng bước của phễu. |
| [Playwright](https://playwright.dev/) | Mở hai kích thước màn hình, thử nhập câu hỏi trên R&D cục bộ, kiểm tra tải trang Học viện hoặc Tin Video công khai. Dùng phiên mới, không gửi biểu mẫu. Lượt mở trang có thể được hệ thống phân tích ghi nhận. |
| [Composio](https://platform.composio.dev/) | Liên kết tài khoản trong dự án Composio trước. Dùng khóa dự án riêng để xem tên và trạng thái tối đa 50 kết nối. Không cấp quyền thao tác hay đăng bài từ phòng. |

GitHub Pages chỉ phục vụ giao diện. Máy chủ trên máy cá nhân lắng nghe tại 127.0.0.1, không mở ra Internet. Không chia sẻ cổng hoặc tạo đường hầm. Trạng thái có cấu hình không xác nhận khóa còn hiệu lực. Nhà cung cấp có thể tính phí hoặc áp dụng hạn mức. Chuyển thẻ khi lệnh đã gửi có thể vẫn tốn lượt.

Chạy `npm test` để kiểm tra giới hạn truy cập và phản hồi API mô phỏng, không cần khóa thật.
