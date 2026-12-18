# Tệp cần mang theo
Một package.json và package-lock.json ở root quản lý chung để tránh lặp cấu hình workspace. tsconfig.json kiểm tra toàn bộ TS. Vite phục vụ apps/web (index.html, src, public) và dùng packages/shared. API cần apps/api/src, packages/shared và biến trong .env.example. Không chuyển .env lên Git.

MCP dùng packages/mcp-audit-server cùng .gitignore và cây source. QA cần agent, web chạy local và Chromium. Kiểm chứng cần tests, eslint.config.js, playwright.config.ts và .github/workflows/ci.yml. Markdown và docs/screenshots dành cho bảo vệ, không cần cho runtime. Không vận chuyển node_modules, dist hay report tạm. Các nhánh đầu chỉ có phần đã triển khai.
