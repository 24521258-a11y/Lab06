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
npx playwright install --no-shell chromium
npm run typecheck && npm run lint && npm test && npm run build && npx playwright test
```

## Dịch vụ thật (tùy chọn)
1. Xem [Firebase](docs/ex-0.1.md) và [S3, IAM, CORS](docs/ex-1.1.md). Tạo apps/web/.env riêng chỉ chứa các dòng VITE_ ở đầu .env.example, điền cấu hình web và đặt VITE_LIVE_FEED=true. Không đưa phần server vào thư mục web.
2. Tạo .env tại root chỉ với các biến server cần dùng. MONGO_URI trỏ tới DB riêng cho lab. GOOGLE_APPLICATION_CREDENTIALS trỏ tới tệp ADC bên ngoài repo cùng Firebase project. Dùng profile AWS hoặc role với region, bucket và CDN đã cấu hình. Bỏ hẳn biến tùy chọn chưa dùng. Nếu bật realtime, điền đủ Pusher server và public key, cluster tương ứng. Channel posts công khai.
3. Chạy npm run api tại root, npm run dev ở terminal khác. Vite chuyển /api đến 127.0.0.1 cổng 3000. GET /api/v2/posts công khai. Hai POST yêu cầu Bearer ID token. Không có seed tự động. Kiểm tra bằng ảnh thử vô hại, không đăng thông tin cá nhân.

## Audit
Chạy `npm run scan` ở root. [Hướng dẫn stdio và fixture](docs/ex-2.1.md) phân biệt lỗi tool và finding. Xem [luồng API](docs/ex-1.2.md) và [delta](docs/ex-0.2.md).

Chạy QA qua `npm run build && npm run preview` rồi `npm run qa` ở terminal khác, không cần model key. Dùng bản demo. [Giới hạn và phê duyệt](docs/ex-2.2.md). Không gõ APPROVE nếu chỉ muốn xem đề xuất. Nếu dùng Chrome sẵn có thay cho Chromium tải về trên Mac, đặt LOCAL_CHROME=1 trước lệnh Playwright hoặc QA.

### Lưu ý bảo mật MongoDB
Chỉ dùng URI chuẩn mongodb:// với danh sách host tin cậy, ví dụ mongodb://127.0.0.1:27017/lab06 cho DB local. Không dùng SRV, timeoutMS, authMechanism hoặc authMechanismProperties. npm audit vẫn đánh dấu 2 mục critical ở mongodb 6.20.0 và mongoose 8.24.15. Đã giới hạn cấu hình theo [SRV](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c), [timeout](https://github.com/advisories/GHSA-77w5-j825-v4qm), [OIDC](https://github.com/advisories/GHSA-c5cf-gf4q-92vj). Không có callback OIDC trong ứng dụng. Đây là biện pháp giảm rủi ro cho lab. Trước triển khai production cần nâng cấp và kiểm thử lại driver ở phiên bản đã vá. Không tự nâng major vì đề yêu cầu Mongoose 8.

## Bản đồ tám Exercise
|Nhánh|Nội dung|
|---|---|
|[ex-0.1](https://github.com/24521258-a11y/Lab06/tree/ex-0.1)|[Auth, dialog và strict](docs/ex-0.1.md)|
|[ex-0.2](https://github.com/24521258-a11y/Lab06/tree/ex-0.2)|[Sprint 1, feed delta](docs/ex-0.2.md)|
|[ex-1.1](https://github.com/24521258-a11y/Lab06/tree/ex-1.1)|[S3 và CORS](docs/ex-1.1.md)|
|[ex-1.2](https://github.com/24521258-a11y/Lab06/tree/ex-1.2)|[Sprint 2, API và upload](docs/ex-1.2.md)|
|[ex-2.1](https://github.com/24521258-a11y/Lab06/tree/ex-2.1)|[MCP v2](docs/ex-2.1.md)|
|[ex-2.2](https://github.com/24521258-a11y/Lab06/tree/ex-2.2)|[Sprint 3, QA giới hạn](docs/ex-2.2.md)|
|[ex-3.1](https://github.com/24521258-a11y/Lab06/tree/ex-3.1)|[GitHub Actions](docs/ex-3.1.md)|
|[ex-3.2](https://github.com/24521258-a11y/Lab06/tree/ex-3.2)|[Năng lực nghề nghiệp](docs/ex-3.2.md) và [33 câu bảo vệ](docs/DEFENSE_QA.md)|

Xem [ảnh thật và output kiểm thử](docs/screenshots/), [lỗi AI](AI_FAILURE_AUDIT.md), [phân rã nhiệm vụ](TASK_DECOMPOSITION.md) và [tệp cần thiết](GO_PRODUCT_FILES.md). Dùng SHOTS=1 npx playwright test để chụp lại ảnh UI. Tắt server dev trước khi chạy E2E. Thiết lập live có thể thay đổi nội dung trang, nên chạy test từ clone sạch không có .env.

[Báo cáo tổng hợp tám Exercise và minh chứng](docs/REPORT.md)
