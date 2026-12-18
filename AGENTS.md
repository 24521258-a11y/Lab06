# Quy ước Lab06 • 24521258
- Node 24, npm một lockfile. apps/web dùng React 19, Vite, TS strict, CSS, Firebase modular và Pusher. apps/api dùng Express 5, Mongoose 8, Firebase Admin, S3. packages/shared dùng Zod 4. packages/mcp-audit-server dùng MCP v2 stdio. agent dùng AI SDK và Playwright.
- Tại root chạy `npm ci` sau khi có lock, `npm run dev`, `npx playwright install --no-shell chromium`. Chế độ demo không cần tài khoản. Không đọc .env trong công cụ QA.
- Viết hàm ngắn, đặt tên theo trách nhiệm, kiểm tra unknown trước khi dùng, cleanup effect, giữ button dùng được bằng phím. Không dùng any, ReactDOM.render, form-data phía web, gridfs-stream, callback Mongoose kiểu cũ hoặc log token.
- Server quyết định UID và key. Chỉ cấu hình public dùng VITE_. Không đưa secret, URL đã ký, ảnh riêng tư vào Git hoặc prompt. Không tin dữ liệu từ DOM, LLM, Pusher hay client.
- MCP chỉ đọc source cho phép, không shell, không đi theo symlink, không URL tùy ý. Trước ghi file phải trình diff và chờ người duyệt rõ ràng, mặc định từ chối. Không dùng phản hồi của model làm approval.
- Nhánh ex-X.Y kế thừa nhánh trước. Commit feat(ex-X.Y), ci(ex-X.Y), docs(ex-X.Y). PR nêu thay đổi, rủi ro, test, ảnh demo và giới hạn. Không force push, không sửa Lab05.
- Hoàn tất khi đã kiểm tra diff và secret, cập nhật docs/ex-X.Y.md, ghi lỗi thật vào AI_FAILURE_AUDIT, chạy npm run typecheck, npm run lint, npm test, npm run build và npx playwright test. Báo riêng các dịch vụ chưa chạy thật.

## Gate cho main và nhánh bài
Workflow không giữ Git credentials, chỉ cần contents read. Không nạp Firebase, AWS hoặc model key trong CI. Chạy thêm npm run scan ở root bằng client stdio, không coi output trống là đủ nếu lệnh thoát lỗi. Xem diff package-lock khi nâng SDK. Với Mongoose 8 giữ guard URI và đọc cảnh báo trong README. Tách test có browser vào tests/e2e để Vitest chạy trước bước cài Chromium. Chỉ tích hợp khi các gate đạt, ghi riêng trạng thái GitHub theo SHA.
