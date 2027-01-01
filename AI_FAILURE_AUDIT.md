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
- Bổ sung điều kiện biên trái để loại hậu tố có dấu gạch ngang. Tạo chuỗi theo độ dài cho test đăng ký. Vẫn dùng fixture marker riêng để xác nhận phát hiện thật. Quét lại 28 tệp không còn finding. Regression ở tests/unit/mcp.test.ts kiểm tra cả Account và bad.fixture. Commit sửa thuộc feat ex-2.1 acbd93a.
Kết quả F03 đạt trong suite 29 Vitest.

## F04 · 2026-12-18 · 2.2
- Trích prompt gốc “Console error inspection.”
- Đầu ra sai `arguments:devtools?{types:['error']}:{}` khi gọi list_console_messages. Lần chạy bridge đầu thất bại. Khi in chẩn đoán cục bộ nhận `Input validation error: Invalid arguments for tool list_console_messages: pageId: Invalid input: expected number, received undefined`.
- Đã dựa trên giả định tool tự chọn tab. Với chrome-devtools-mcp 1.17.0 cần gọi list_pages, tìm dòng đúng URL cố định, kiểm tra số nguyên rồi truyền pageId. Không in nội dung console thô.
- Regression npm run qa trên vite preview đọc được snapshot và console, errors bằng 0. Lần probe Vite dev trước đó ghi 2 lỗi khi chặn WebSocket, không quy kết đó là lỗi production. Commit sửa thuộc feat ex-2.2 244c400.

## F05 · HW1 · Bảng tin local
- Yêu cầu “tự chạy hẳn lên local”. Bản đầu dùng chuỗi demo-only ở apiKey và đặt tên mốc trong span con.
- npm run scan báo credential-risk ở auth.ts và missing-name ở Feed.tsx. Đây là mã giả cho emulator và giới hạn của bộ quét JSX tĩnh. Không phải bằng chứng lộ khóa hoặc thiếu tên trong trình duyệt.
- Dùng định danh demo của môi trường thử và thêm tên truy cập gồm cả giờ lẫn tiêu đề. Kiểm tra lại bằng npm run scan và bài test carousel trong feed.spec.ts.

## F06 · HW2 · Xác nhận kết quả ghi
- Yêu cầu HW2 trang 20 về phê duyệt. Bản đầu đọc thẳng r.structuredContent?.status từ MCP.
- npm run typecheck báo TS2339 ở agent/homework.ts vì phản hồi chưa có kiểu xác nhận. Chạy được nhánh từ chối chưa đủ để kết luận nhánh lưu là đúng.
- Dùng Zod xác nhận status bằng saved. tests/unit/homework.test.ts kiểm tra diff bằng git apply --check, cấp quyền đúng một lần qua hàm ghi trong bộ nhớ và thử gọi MCP trực tiếp không có quyền. Không tự phê duyệt thay người dùng.

## F07 · HW3 · Cấu hình quan sát
- Trang 32 yêu cầu Sentry và Web Vitals. Bản đầu truyền sendDefaultPii vào Sentry.init. TypeScript báo TS2353 trong observability.ts trên @sentry/react 11.30.0.
- Dùng dataCollection để tắt thu thập thông tin người dùng, cookie, header và tham số URL. Tích hợp chỉ khởi động khi build có DSN. CLS không dùng đơn vị thời gian.
- npm run typecheck và build đã qua. Đọc các mốc lab06:LCP, lab06:INP và lab06:CLS bằng Performance API trên preview. Chưa kiểm tra đầu nhận Sentry cloud.

## F08 · HW3 · Tên nút carousel
- Khi đo trang chủ, Lighthouse đạt 100 nhưng mục label-content-name-mismatch vẫn liệt kê bốn nút. aria-label do F05 thêm vào ghép giờ và tên theo cách khác chữ trên màn hình. Bỏ dấu ngăn cách vẫn còn cảnh báo.
- Dùng chính chữ hiển thị làm tên, sửa scanner duyệt qua JSX con. Kiểm tra lại Lighthouse, npm run scan và hai chiều bàn phím trong feed.spec.ts. Điểm tổng không thay thế việc xem từng mục.
