# Học tiếng Trung · HSK 3.0 · HSK 1 + 2 + 3 + 4 (quyển thượng, quyển hạ)

App học tiếng Trung theo bài (1894 từ: 1645 từ trong sách + 249 từ mở rộng chuẩn HSK 3.0, 68 bài, 4 lộ trình HSK 1–4) chạy trên điện thoại và máy tính, dùng được cả khi không có mạng.

- Mở app: https://minhtuanng28.github.io/hsk2/ — trên iPhone: Safari → Chia sẻ → Thêm vào MH chính.
- Flashcard ôn tập lặp lại ngắt quãng, trắc nghiệm, kế hoạch học mỗi ngày, chuỗi ngày, XP, huy hiệu.
- Mỗi từ: pinyin tô màu thanh điệu, nghĩa Việt + Anh, Hán Việt, phân tích bộ thủ, cấu tạo từ, cụm từ hay dùng, câu ví dụ.
- Bài khóa song ngữ (hội thoại + đoạn văn) có pinyin, tiếng Việt, tiếng Anh, nghe cả bài và nhập vai.
- Lịch ôn FSRS-6 (trọng số mặc định của open-spaced-repetition), chọn độ nhớ 85/90/95%; thẻ cũ tự quy đổi.
- Chạm từ để tra trong bài khóa và truyện, nhại câu (ghi âm, so với mẫu), truyện ngắn theo cấp, thi thử đủ câu có tính giờ.
- [Thị trấn Hán ngữ](https://minhtuanng28.github.io/hsk2/the-gioi/) (`the-gioi/`): phố 3D để nhập vai. Diễn lại bài khóa HSK 1–4 tại chỗ, 22 tình huống đời thường ở ba cấp (chọn câu, ghép câu, tự nói), nhiệm vụ tân thủ và hằng ngày, chuyện riêng của từng nhân vật, tủ đồ, sân nhà. Phía tây là phố cổ Thanh Hà Phường và Tây Hồ (`tay-ho.js`): đê Bạch, cầu Đoạn, đê Tô, tháp Lôi Phong, đi thuyền một vòng hồ có thuyết minh. Map thứ hai là làng Đêm tuyết (`?map=tuyet`: `tuyet.js`, `du-lieu-tuyet.js`, `chuyen-tuyet.js`): 8 nhân vật, 8 tình huống mùa đông HSK 1–4, mạch Lễ hội băng tuyết, 22 từ; dùng chung bộ máy, xu, sao và tủ đồ. Dữ liệu bài khóa sinh bằng `python3 tools/the-gioi/tao-bai-khoa.py`.
- Ngữ pháp HSK 3 chuyên sâu (`hsk3-sau.json`): 54 điểm có cách dùng, lỗi người Việt hay gặp, ví dụ, câu điền; 90 câu hỏi hiểu bài cho bài khóa.
- Nói với AI và truyện AI: dùng khóa Gemini của người dùng, lưu trên máy; phần còn lại vẫn chạy offline.
- Bài nghe: tự nạp ZIP/MP3 của giáo trình, app xếp theo bài và lưu trên máy (không kèm file nghe trong repo); chỉnh tốc độ, lặp, nghe offline.
- Phát âm: ghi âm người bản xứ → giọng Google (khi có mạng) → giọng tiếng Trung của máy.
- [Nhịp sống 2027](https://minhtuanng28.github.io/hsk2/nhip/) (`nhip/`): kế hoạch ngày, lịch tuần kéo thả, thói quen, mục tiêu năm, sơ đồ trọng tâm. `noi.js` nối với Học viện: đọc giấc ngủ, buổi tập, lượt ôn HSK, phút học; tick được việc hôm nay, thẻ kế hoạch và lịch content. Dữ liệu riêng ở trường `nhip` của `users/{uid}`. Mở trong Học viện: Phòng → Nhịp sống, hoặc `academy/?room=nhip`.
- [Tủ kiến thức](https://minhtuanng28.github.io/hsk2/tu/) (`tu/`): tủ 300 ngăn (`ngan.json`, 15 chủ đề, mỗi ngày một ngăn) và tủ 1000 ngăn (`ngan2.json`, 20 chủ đề, mỗi ngày ba ngăn; mở thẳng bằng `tu/#nghin`). Chạm để lật, ôn lại sau 1, 3, 7, 16, 35 ngày; tranh động ở `scenes.js`, `scenes2.js`; âm thanh nhẹ tổng hợp ở `am.js`. `noi.js` lưu tiến độ ở trường `tu300` của `users/{uid}` (ngăn của tủ 1000 có tiền tố `k`), chạy được khi mất mạng; "Kể sâu hơn" dùng khóa Gemini chung với app HSK. Trong Học viện là quầy hai tủ ngăn kéo (`tuKiosk`), đi tới là mở; ngăn trên tủ sáng theo tiến độ thật. Mở nhanh: Phòng → Tủ kiến thức, hoặc `academy/?room=tu`.
- [Bàn Mintun](https://minhtuanng28.github.io/hsk2/ban/) (`ban/`): bàn làm việc để mở cả ngày, gom link mọi web đã làm, việc, ghi chú dạng khối, thói quen, lịch, từ HSK trong ngày và bảng số liệu đăng bài, quảng cáo. Kéo thả, đổi cỡ từng thẻ, sáng tối, Việt Anh, cài được trên Mac, Windows, iPhone, iPad. Dữ liệu ở trường `ban` của `users/{uid}`; số liệu lấy qua Apps Script chỉ đọc `tools/tram-so-lieu/`. Trước khi đưa bản mới lên, chạy `node ban/tools/dong-goi.mjs`.
- Đăng nhập Google / email (Firebase) để đồng bộ tiến độ giữa các thiết bị và lên bảng xếp hạng.
- `widget-hsk.js` + `words.json` + `capy-*.png`: widget màn hình khoá và màn hình chính cho app Scriptable, có bé capybara.

Từ mở rộng: danh sách từ chuẩn HSK 3.0 (bộ dữ liệu complete-hsk-vocabulary, MIT), xếp vào bài có chủ đề gần nhất. Ghi âm: bộ HSK của Yue Tan (Shtooka, CC BY-SA) qua audio-cmn. Phân tích chữ: Make Me a Hanzi. Bài khóa và hình capybara được soạn/vẽ riêng cho app.
