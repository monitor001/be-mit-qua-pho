# Bé Mít Qua Phố — seri game ATGT tiểu học

Prototype có **25 bài tương tác**: 5 lớp, mỗi lớp 5 bài; mỗi bài có 5 tình huống nguy hiểm để nhận biết và xử lý an toàn. Trang bìa giới thiệu khóa học dẫn vào năm thẻ lớp; chọn lớp mở năm thẻ bài. Menu chơi tự do và trò chơi chủ đề không còn trong giao diện.

Bản đồ đủ 25 bài, cách dùng trong lớp và nguồn: [`CURRICULUM_MAP.md`](./CURRICULUM_MAP.md). Kế hoạch sản phẩm/an toàn: [`PLAN.md`](./PLAN.md).

Bộ tài liệu gốc được dẫn là phê duyệt theo Quyết định 4667/QĐ-BGDĐT năm 2020. **Game Bé Mít là học liệu bổ trợ độc lập, không phải sản phẩm đã được Bộ GD&ĐT/AIP Foundation tích hợp hoặc phê duyệt.** Chưa có giáo viên/chuyên gia review, chưa thử với trẻ và chưa xác nhận hiệu quả học tập.

## Chạy trên máy

Từ thư mục này chạy:

```text
C:/Users/hoang/AppData/Local/Programs/Python/Python311/python.exe serve.py
```

Mở <http://127.0.0.1:5176/>. Đọc trang bìa khóa học rồi bấm “Bắt đầu học”. Chọn một trong năm thẻ lớp để xem đúng 5 thẻ bài; chọn bài để đi qua 5 tình huống. Có thể quay lại danh sách lớp hoặc trang bìa; tiến độ học lưu trong phiên trình duyệt.

## Mở trên điện thoại / máy tính bảng

**1. Dùng trong lớp, không cần internet (máy tính phát Wi-Fi nội bộ)**

```text
python serve.py 0.0.0.0        # in sẵn địa chỉ, ví dụ http://192.168.1.12:5176/
```

Điện thoại/tablet bật cùng Wi-Fi, mở địa chỉ đó trong Chrome/Edge/Safari. Không cần host, không cần tài khoản.

**2. Cài như ứng dụng, học offline (PWA)**

- Ứng dụng có `manifest.webmanifest`, icon và `sw.js`. Mở lần đầu khi có mạng, sau đó bấm **“Tải âm thanh để học offline”** ở trang bìa để lưu 501 câu đọc tiếng Việt (~10 MB) vào máy.
- Android/Chrome: menu ⋮ → *Cài đặt ứng dụng* / *Thêm vào màn hình chính*. iOS/Safari: *Chia sẻ* → *Thêm vào Màn hình chính*.
- Sau đó mở được không cần mạng: trang bìa, 5 lớp, 25 bài, 125 tình huống, hình minh hoạ và giọng đọc đều chạy offline. Kiểm chứng bằng `node scripts/pwa-probe.mjs` (ngắt mạng rồi reload).

**3. Đưa lên website tĩnh miễn phí**

Toàn bộ là file tĩnh (không cần backend). Tạo repo GitHub → Settings → Pages → chọn nhánh, hoặc kéo thả thư mục vào Netlify/Dropbox Pages. Lưu ý giữ nguyên cấu trúc `index.html`, `src/`, `assets/audio/`, `icons/`, `manifest.webmanifest`, `sw.js`. Nếu đặt trong thư mục con, các đường dẫn tương đối vẫn hoạt động.

**4. Đóng gói APK (nếu cần sau này)**

Cùng mã nguồn này có thể bọc bằng Capacitor thành APK Android; cần cài JDK 17 + Android SDK trước khi build. Chưa thực hiện ở bản hiện tại.

```text
node --test tests/game.test.mjs tests/series.test.mjs tests/curriculum.test.mjs tests/audio.test.mjs tests/speech.test.mjs
node tests/smoke-browser.mjs
```

`scripts/audio-probe.mjs` đo âm thanh cue trong Edge thật; `scripts/clip-probe.mjs` xác nhận file giọng đọc tiếng Việt được tải (HTTP 200) và im lặng khi tắt tiếng; `scripts/art-report.mjs` in độ phủ minh hoạ (backdrop/đạo cụ từng tình huống) và `scripts/art-shots.mjs` chụp ảnh từng tình huống trong Edge thật để kiểm tra bằng mắt. `scripts/speech-probe.mjs` kiểm tra phần đọc bằng giọng trình duyệt (giả lập `speechSynthesis`).

Tạo lại giọng đọc tiếng Việt (offline, không cần key):

```text
node scripts/dump-tts-texts.mjs
python scripts/tts_generate.py     # cần: pip install piper-tts, models/piper/*.onnx, ffmpeg
```

Browser smoke cần Microsoft Edge và Playwright có sẵn trong workspace cha. Ứng dụng không cần thư viện runtime, không tải font ngoài, không gửi dữ liệu hay gọi mạng ngoài.

## An toàn và giới hạn

- Mỗi bài gồm năm câu hỏi tình huống ngắn; chưa thay phần Khởi động–Khám phá–Thực hành–Vận dụng của sách hoặc hướng dẫn giáo viên.
- Học sinh luôn chơi cùng giáo viên/người lớn; tình huống đường thủy, đường hàng không, xe đạp và sự cố được thể hiện nhẹ nhàng, không có va chạm đồ họa.
- Nội dung cần giáo viên tiểu học và chuyên gia ATGT rà trước khi dùng với trẻ. Game không thay giám sát ngoài đời.
- Không có tài khoản, quảng cáo, analytics, camera, microphone, hồ sơ học sinh hay dữ liệu cá nhân.
- Âm thanh cue được tổng hợp ngay trong trình duyệt (Web Audio), không tải tệp và không gọi mạng; có thể tắt bằng nút “Âm thanh” trên thanh trên cùng. Nếu trình duyệt chặn âm thanh, bài học vẫn chạy bình thường.
- Giọng đọc tiếng Việt là file MP3 sinh sẵn bằng **Piper** (mã nguồn mở, giọng `vi_VN-vais1000-medium`, chạy hoàn toàn trên máy, không cần API key). Khi thiếu file, ứng dụng lùi về giọng vi-VN của trình duyệt. Cách tạo lại ở mục Kiểm tra.
