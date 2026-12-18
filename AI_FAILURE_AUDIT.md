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
- npm run lint đã đạt. tests/unit/api.test.ts ép create throw và kiểm tra đúng JSON 500, không có chi tiết nội bộ. 21 test đạt. Chưa mô phỏng riêng nhánh headersSent. Commit sửa thuộc feat ex-1.2 dcb6fe5.

## F03 · 2026-12-18 · 2.1
- Trích prompt gốc “Kiểm tra dấu hiệu hardcoded credentials.”
- Đầu ra sai, trích nguyên nhánh regex đầu tiên của tôi
```regex
(?:api[_-]?key|secret(?:accesskey)?|token|password|private[_-]?key)["']?\s*[:=]\s*["'`][^"'`]{8,}["'`]
```
- Chạy npm run scan trả credential-risk ở Account.tsx:103. Biểu thức khớp phần cuối new-password trong toán tử ba ngôi của autoComplete rồi coi current-password là secret. Có thêm cảnh báo hợp lý tại auth.test.ts:9 cho mật khẩu thử dạng literal.
- Bổ sung điều kiện biên trái để loại hậu tố có dấu gạch ngang. Tạo chuỗi theo độ dài cho test đăng ký. Vẫn dùng fixture marker riêng để xác nhận phát hiện thật. Quét lại 28 tệp không còn finding. Regression ở tests/unit/mcp.test.ts kiểm tra cả Account và bad.fixture. Commit sửa thuộc feat ex-2.1.
Kết quả F03 đạt trong suite 29 Vitest.
