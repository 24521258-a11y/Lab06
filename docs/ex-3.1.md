# 3.1 · Gate kiểm chứng
.github/workflows/ci.yml chạy khi push và pull_request. checkout không giữ credential. Runner Ubuntu dùng Node 24, cache npm, npm ci theo lockfile, tsc --noEmit, ESLint, Vitest, scan stdio, Vite build, cài Chromium kèm thư viện hệ thống và Playwright. Dùng full Chromium với channel chromium, nên --no-shell không bỏ browser test nào. Không có deploy, secret hay thay đổi branch protection.

Chạy tại root theo README, đóng Vite cổng 5173 trước E2E vì Playwright tự khởi động server riêng. Xem kết quả cụ thể theo SHA trong EXECUTION_LOG. Cảnh báo của npm audit được lưu riêng vì major Mongoose bị ràng buộc. Kết quả CI không chứng minh backend cloud hoặc mức WCAG.

Kết quả cài sạch trên macOS arm64 đạt 34/34 Vitest và 6/6 Chromium, 34 tệp scan không có finding, tsc, lint và build exit 0. Ảnh ex-3.1-vitest và ex-3.1-playwright ở docs/screenshots.

Sau push, [GitHub Actions 50251843372](https://github.com/24521258-a11y/Lab06/actions/runs/50251843372) cho commit 42ad8d0 trả success. Xem ex-3.1-actions.png, ảnh chụp dữ liệu từng bước từ GitHub Actions API.
