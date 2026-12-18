# Nhật ký lỗi do AI tạo
Chỉ ghi lỗi tái hiện từ mã sinh trong phiên, kèm trích yêu cầu gốc, đầu ra sai, nguyên nhân, sửa, test và commit. Tại mốc lập kế hoạch chưa phát sinh lỗi triển khai. Các mẫu lỗi cố ý trong tests là SYNTHETIC TEST FIXTURE và không được tính.

## F01 · 2026-12-18 · 1.1
- Trích prompt gốc “Backend xác nhận trạng thái upload trước khi ghi metadata.”
- Đầu ra sai nguyên văn `result.Body?.destroy();` tại apps/api/src/storage.ts. Chạy npm run typecheck nhận TS2339: Property 'destroy' does not exist on type 'StreamingBlobPayloadOutputTypes'.
- Tôi mặc định body luôn là Node Readable, trong khi union của AWS SDK gồm cả Web Stream. Đổi thành `await result.Body?.transformToWebStream().cancel();` nếu Range bị bỏ qua.
- Regression tests/unit/storage.test.ts mô phỏng status 200 và kiểm tra cancel thật. Typecheck và cả 6 test đạt. Commit sửa là commit feat của ex-1.1 6dc17d1.

## F02 · 2026-12-18 · 1.2
- Trích prompt gốc “Express 5 async error middleware.”
- Đầu ra lỗi tại apps/api/src/app.ts dòng 65 là `const errors: ErrorRequestHandler = (err, _req, res, _next) => {`. npm run lint trả `'_next' is defined but never used  @typescript-eslint/no-unused-vars`.
- Đã giả định quy ước gạch dưới được ESLint bỏ qua và chưa xử lý trường hợp đã gửi header. Xóa tham số thứ tư sẽ khiến Express không nhận diện error middleware. Đổi thành next và thêm `if (res.headersSent) return next(err);`.
- npm run lint đã đạt. tests/unit/api.test.ts ép create throw và kiểm tra đúng JSON 500, không có chi tiết nội bộ. 21 test đạt. Chưa mô phỏng riêng nhánh headersSent. Commit sửa thuộc feat ex-1.2.
