# 1.2 · Sprint 2
apps/api/src/app.ts nhận Services để Supertest chạy cùng route với production. main.ts nối Admin verifyIdToken, Mongo, S3 và Pusher. JSON giới hạn 16 KiB, file giới hạn riêng 5 × 1024² byte. Header Bearer được kiểm tra trước body. Không có endpoint multipart. Vé Upload TTL được kiểm tra hạn trực tiếp vì Mongo dọn TTL bất đồng bộ. Post._id dùng UUID của vé để hai POST cùng vé không tạo hai bản ghi. Index createdAt và _id phục vụ thứ tự ổn định cho 20 bài. Không có benchmark.

Client đọc File từ FormData, XHR PUT gốc với tiến độ thật, timeout PUT 60 giây và fetch 15 giây. 100% chỉ cho biết đã gửi bytes. Chỉ hiển thị thành công sau response tạo bài hợp lệ. Lỗi giữ form cho lần thử thủ công. Nếu POST timeout cần xem lại feed trước khi tạo vé mới. Pusher hỏng sau insert không đảo ngược DB. Lỗi nội bộ được rút gọn trước khi trả.

Xem [Express 5](https://expressjs.com/en/guide/error-handling.html), [Admin SDK](https://firebase.google.com/docs/auth/admin/verify-id-tokens). tests/unit/api.test.ts thay các dịch vụ bằng adapter. tests/unit/upload.test.ts dùng Response thật với HTTP giả lập. tests/e2e/upload.spec.ts bắt PUT trong browser. Không suy ra dịch vụ ngoài hay CORS thật đã chạy.

Đạt typecheck, lint, build, 21 Vitest và 5 E2E Chrome. Supertest trả 200, 401 và 400 như ảnh ex-1.2-api. Browser gửi đúng 3 byte fixture và mở lại nút sau 503. Chưa dùng tài khoản cloud hoặc Mongo thật.
