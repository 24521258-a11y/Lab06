# HW1 – Bảng tin và ảnh trận đấu

Nhánh hw-1 kế thừa main. Trang 19 cho phép S3. Giữ PUT trực tiếp và điều kiện If-None-Match thay vì trộn thêm Cloudinary ở trang 30. Chữ ký 120 giây có thể được dùng lại trước hạn. Quyền ghi một lần dựa trên điều kiện PUT và khóa duy nhất trong MongoDB. Ảnh chỉ xem trước trên máy khi còn chờ. POST 201 mới thêm bản ghi. Nếu Pusher báo trước, cùng uploadId chỉ hiện một lần. Lỗi bỏ bản xem trước, giữ form để người dùng kiểm tra rồi thử lại.

## Cách chạy lại tại máy cá nhân
1. Node 24, npm ci. Chạy MongoDB trên 127.0.0.1:27066 với thư mục dữ liệu mới. Khởi động Firebase CLI bằng `firebase emulators:start --only auth --project demo-lab06` với emulator auth ở 127.0.0.1:9099. Chỉ dùng dữ liệu giả.
2. Chạy RustFS ở 127.0.0.1:9060, tạo bucket lab06, tạo khóa riêng cho thử nghiệm. Cho phép GET đối với evidence/* trong bucket thử trên loopback, CORS GET, HEAD, PUT từ http://127.0.0.1:5186 với content-type và if-none-match. Không tái dùng cấu hình thử trên cloud.
3. Tệp .env ở root chứa LAB_LOCAL=true, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099, MONGO_URI=mongodb://127.0.0.1:27066/lab06, AWS_REGION=us-east-1, S3_BUCKET=lab06, CDN_BASE_URL=http://127.0.0.1:9060, LAB_ACCESS_ID và LAB_STORAGE_KEY của RustFS. Chạy `npm run api`. Ở terminal khác chạy `VITE_LAB_LOCAL=true npm run dev -- --port 5186`. Truy cập bằng 127.0.0.1. Dùng hai tab cùng trình duyệt để thử BroadcastChannel.
4. Đối với cloud xem ex-0.1 và ex-1.1. Bỏ toàn bộ biến thử nghiệm, đặt VITE_LIVE_FEED=true và cấu hình Firebase thật. Pusher dùng posts/inserted khi điền đủ biến trong .env.example. Bản tĩnh không tải các biến riêng và không đăng dữ liệu.

Tham khảo [Firebase Emulator](https://firebase.google.com/docs/emulator-suite/connect_auth) và [AWS presigned URL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html). Xem kiểm thử rollback trong tests/e2e/upload.spec.ts.
