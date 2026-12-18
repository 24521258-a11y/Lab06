# Lab06 · 24521258 · UIT
Bảng tin phân tích trận đấu giả lập. Phạm vi gồm tám Exercise và ba Sprint trên các nhánh kế thừa. Xem [WBS](WBS.md), [audit đề](ASSIGNMENT_AUDIT.md) và [nhật ký](EXECUTION_LOG.md).

## Chạy demo trên macOS arm64
Dùng Terminal native (uname -m hiện arm64), cài Node.js 24 LTS arm64 kèm npm. Từ thư mục cha chạy

```sh
git clone https://github.com/24521258-a11y/Lab06.git
cd Lab06
npm ci
npm run dev
```

Mở http://127.0.0.1:5173. Không cần .env cho demo. Trên terminal thứ hai tại root chạy

```sh
npx playwright install chromium
npm run typecheck && npm run lint && npm test && npm run build && npx playwright test
```
