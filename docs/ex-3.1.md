# 3.1 · Gate kiểm chứng
.github/workflows/ci.yml chạy khi push và pull_request. checkout không giữ credential. Runner Ubuntu dùng Node 24, cache npm, npm ci theo lockfile, tsc --noEmit, ESLint, Vitest, scan stdio, Vite build, cài Chromium kèm thư viện hệ thống và Playwright. Dùng full Chromium với channel chromium, nên --no-shell không bỏ browser test nào. Không có deploy, secret hay thay đổi branch protection.

Chạy kiểm thử từ thư mục gốc. Đóng Vite ở cổng 5173 trước khi chạy E2E vì Playwright tự khởi động server riêng. Cảnh báo của npm audit được lưu riêng vì major Mongoose bị ràng buộc. Kết quả CI không chứng minh backend cloud hoặc mức WCAG.

Kết quả cài sạch trên macOS arm64 đạt 34/34 Vitest và 6/6 Chromium, 34 tệp scan không có finding, tsc, lint và build exit 0.

Sau push, [GitHub Actions 50251843372](https://github.com/24521258-a11y/Lab06/actions/runs/50251843372) cho commit 42ad8d0 trả success.
