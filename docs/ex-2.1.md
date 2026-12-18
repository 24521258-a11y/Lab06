# 2.1 · Audit qua stdio
npm run mcp dành cho host. Dùng npm run scan để client khởi chạy subprocess Node, gọi cả hai tool và đóng transport. npm run scan -- tests/fixtures/bad.fixture trả exit 1 có chủ đích. Dùng good.fixture cho kết quả sạch. Ví dụ ../outside.ts trả isError cho cả hai lần gọi liên tiếp mà không làm chết server.

npm view và lock xác nhận @modelcontextprotocol/server và client 2.6.0, [SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/) hỗ trợ spec 2026-07-28. Dùng registerTool, Zod v4 strict input và output, structuredContent cùng text, stderr cho lỗi. Theo slide 17, finding có isError true dù phép quét hoàn tất. scanned bằng 0 biểu thị lỗi phạm vi. Không bật HTTP.

Nguồn được liệt kê từ root module, chỉ JS/TS, .env.example và fixture khi gọi đích danh. Không ghép đường dẫn do model đưa vào hệ thống tệp. Từ chối symlink, hardlink tệp nguồn, tệp trên 512000 byte và cây quá 5000 mục. So mẫu .gitignore ở root, không đọc .env thật. Cần kiểm tra thêm git ls-files vì ignore không bỏ tệp đã track. Không chống được tiến trình cục bộ tráo tệp đồng thời.

Regex có thể bỏ sót mã hóa hoặc chuỗi ghép. AST chỉ xét JSX nội tại và heuristic của toggle, biểu thức có thể rỗng khi render. Không đánh giá được mọi accessible name, contrast hay thứ tự focus.

Đạt 29 Vitest, 5 Playwright, strict, lint, build. Stdio phát hiện đúng 4 finding tại dòng 2–5, không in giá trị marker. Ảnh ex-2.1-mcp hiển thị stdout của client.
