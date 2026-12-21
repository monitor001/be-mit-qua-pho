# Seri 25 bài ATGT tương tác — Bé Mít Qua Phố

## Mục tiêu

Làm bản luyện tập số có thể đặt sau phần Khám phá/Thực hành trong bộ *Tài liệu Giáo dục an toàn giao thông dành cho học sinh tiểu học* (lớp 1–5; 5 bài mỗi lớp). Trang bìa giới thiệu khóa học; sau đó chọn lớp, chọn bài. Mỗi bài đưa học sinh qua năm tình huống nguy hiểm có lựa chọn xử lý an toàn, rồi dùng câu gợi mở thảo luận.

Đây là prototype bổ trợ độc lập; không thay sách/giáo án, không thay người lớn giám sát và **chưa được Bộ GD&ĐT, AIP Foundation, giáo viên hay chuyên gia phê duyệt/tích hợp**. Nguồn được dẫn về bộ sách nói sách được phê duyệt theo Quyết định 4667/QĐ-BGDĐT ngày 24/12/2020; quyết định đó không áp dụng cho game này.

## Đầu ra hiện có

- `src/curriculum.mjs` + `src/situations/`: 5 lớp, đúng 5 bài theo thứ tự mỗi cuốn; tổng 25 bài. Mỗi bài có năm tình huống, mỗi tình huống ba lựa chọn (một đáp án an toàn), phản hồi nhẹ và mục tiêu/câu hỏi giáo viên.
- `src/game.mjs`: engine chạm/chọn, phản hồi nhẹ và sao khi hoàn thành.
- `src/ui.mjs`: trang bìa giới thiệu khóa học → năm thẻ lớp → đúng năm thẻ bài/lớp → năm tình huống/bài; không có menu chơi tự do hoặc trò chơi ngoài danh sách bài học.
- `src/audio.mjs`: âm thanh cue tự tổng hợp bằng Web Audio — mở đầu tình huống, chọn an toàn, nhắc nhẹ khi chọn chưa an toàn, hoàn thành bài. Không tải tệp, không gọi mạng.
- `src/scene-art.mjs` + phần vẽ trong `src/ui.mjs`: minh hoạ vẽ theo TỪNG tình huống (không phải theo bài). Backdrop đường bộ/mặt nước/sân bay/đường sắt cộng đạo cụ (đèn tín hiệu, vạch qua đường, biển báo, xe buýt, xe máy, xe đạp, ô tô, cửa xe, dây an toàn, công trình, cửa hàng, bóng, tai nghe, mũ, áo phao, đám đông, tàu/thuyền) suy ra từ `hazard`/`prompt`; có biến thể bố cục để năm tình huống của một bài không vẽ y hệt nhau. Vẽ bằng canvas, không tải ảnh, không gọi mạng.
- `src/speech.mjs` + `src/audio-clips.mjs`: giọng đọc tiếng Việt. Mặc định phát file MP3 sinh bằng Piper (`vi_VN-vais1000-medium`, mã nguồn mở, chạy local) cho tình huống và đáp án; nếu thiếu file thì dùng giọng vi-VN của trình duyệt. Cùng nút bật/tắt với âm thanh cue.
- Tạo lại giọng đọc (offline, không cần key): `node scripts/dump-tts-texts.mjs && python scripts/tts_generate.py` — cần `pip install piper-tts`, model tại `models/piper/`, ffmpeg để mã hoá MP3; kết quả 501 file `assets/audio/*.mp3` (~5 MB).
- `manifest.webmanifest` + `sw.js` + `icons/`: PWA — cài được trên điện thoại/máy tính bảng và học offline; nút “Tải âm thanh để học offline” ở trang bìa lưu sẵn 501 câu đọc. `scripts/pwa-probe.mjs` kiểm tra bằng cách ngắt mạng rồi reload.
- `serve.py` nhận host/port: `python serve.py 0.0.0.0` phát qua Wi-Fi nội bộ và in địa chỉ cho điện thoại.
- `CURRICULUM_MAP.md`: ma trận 25 bài, hướng dẫn tích hợp và nguồn đối chiếu.
- Tiến độ bài/lớp chỉ giữ trong phiên trình duyệt; không có backend/API hay thu dữ liệu người chơi.

## Hình thức dùng trong lớp

1. Giáo viên chọn bài trong lộ trình cùng lớp 1–5.
2. Dạy nội dung theo sách. Game dùng như một lượt luyện tập/chốt ý; mỗi bài có năm tình huống cho lớp nhận diện nguy cơ và chọn đáp án.
3. Khi chọn sai, game nhắc nhẹ và cho thử lại; không phạt hay phát hình va chạm.
4. Giáo viên dùng câu hỏi gợi mở trong bài để nối với tình huống địa phương; trẻ không được yêu cầu tự thử hành vi nguy hiểm ngoài đường.

Bộ sách mô tả các phần Khởi động, Khám phá, Thực hành, Vận dụng và tự đánh giá. Prototype chỉ hỗ trợ năm câu hỏi tình huống mỗi bài, chưa hiện thực đầy đủ các phần đó hoặc bài tập offline.

## Ranh giới nội dung và an toàn

- Tên/chuỗi bài bám mục lục sách; tình huống, câu hỏi, lựa chọn, phản hồi và minh họa trong game được viết riêng, không sao chép câu hỏi/hình từ sách.
- Các chủ đề luật ATGT cần giáo viên/chuyên gia rà soát trước khi dùng; mọi luật/quy chuẩn cần kiểm tra phiên bản hiện hành.
- Trẻ em luôn cùng giáo viên/người lớn. Bài lớp 4 về tai nạn dùng ngôn ngữ không hù dọa; bài lớp 5 về sự cố hướng trẻ tìm người lớn và giữ khoảng cách, không tự tiếp cận hiện trường.
- Không thu tên, ảnh, giọng nói, vị trí, tài khoản, hồ sơ hoặc dữ liệu cá nhân. Không có analytics/quảng cáo.

## Kiểm tra kỹ thuật

```text
node --test tests/game.test.mjs tests/series.test.mjs tests/curriculum.test.mjs tests/audio.test.mjs tests/speech.test.mjs
node tests/smoke-browser.mjs
```

Browser smoke kiểm tra trang bìa, năm thẻ lớp → năm thẻ bài/lớp → đủ 125 tình huống; thử sai nhẹ/đúng, hoàn thành, nút âm thanh, mobile và không có request ngoài.

Chạy local:

```text
C:/Users/hoang/AppData/Local/Programs/Python/Python311/python.exe serve.py
```

Mở <http://127.0.0.1:5176/>.

## Giả thuyết kinh doanh — chưa xác thực

Có thể cung cấp bộ luyện tập tuỳ chỉnh cho trường/trung tâm nếu giáo viên chủ động yêu cầu, nhưng chưa có lớp nào dùng, chưa được kiểm định sư phạm, chưa đo hiệu quả, chưa có người mua hoặc willingness-to-pay. Không đặt giá/tiếp cận khách/đăng quảng bá ở bước này.

## Cổng trước khi thử với trẻ

1. Giáo viên tiểu học đối chiếu 25 câu hỏi với bản sách và kế hoạch dạy học thực tế.
2. Chuyên gia ATGT rà nội dung luật, đáp án, hình vẽ và lời khuyên đời thực.
3. Chỉ thử sau khi nhà trường/người giám hộ đồng ý; có người lớn giám sát; không ghi dữ liệu định danh.
4. Sửa ngôn ngữ/khó khăn theo phản hồi; không tuyên bố hiệu quả học tập nếu chưa đánh giá.

## Nguồn

Danh mục sách theo từng lớp, luật và quy chuẩn xem `CURRICULUM_MAP.md`.
