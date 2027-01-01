# Replay · Lab 06 Homework

**24521258 · Dinh Nhat Bao Nhi**
[Bảng tin](https://24521258-a11y.github.io/Lab06/) · [Man Dan FC](https://24521258-a11y.github.io/Lab06/?view=table) · [GitHub Actions](https://github.com/24521258-a11y/Lab06/actions)

Bản Pages dùng dữ liệu minh họa. Mở Man Dan FC và chọn **Vòng tiếp** hai lần để xem đội rơi xuống cuối bảng rồi thắng trở lại. Bảng tin công khai cho phép xem và tương tác cục bộ. Muốn đăng bài với xác thực và lưu ảnh, chạy [môi trường tích hợp HW1](docs/hw-1.md).

## Chạy nhanh

Dùng Node 24 và npm. Cài bằng `npm ci`. Chạy `npm run dev` và mở http://127.0.0.1:5173/. Để thử bản production tại máy, chạy `npm run build` rồi `npm run preview` và mở http://127.0.0.1:4173/. Không cần khóa cho bản demo.

## Kiến trúc

- **HW1 · React 19 và Express 5.** Feed nhận ảnh và chú thích qua FormData. Firebase Admin xác nhận Bearer token trước khi ký PUT. Trình duyệt gửi ảnh trực tiếp đến S3, cập nhật tiến độ từ XHR và gửi mã upload cho API. API kiểm tra chủ sở hữu, kích thước, loại và phần đầu tệp trước khi tạo bài. Mongoose 8 sắp xếp theo createdAt và _id giảm dần. Pusher phát posts/inserted, hook lọc bản trùng và hủy đăng ký khi rời trang. Trong chế độ local, hai tab liên lạc qua BroadcastChannel.
- **HW2 · MCP stdio.** packages/mcp-audit-server kiểm tra mã nguồn, cấu hình và cây truy cập của bản preview. agent/homework.ts dùng ToolLoopAgent với bộ điều hợp thử nghiệm, giới hạn 15 bước và yêu cầu duyệt trước khi ghi diff. Xem [AGENTS.md](AGENTS.md).
- **HW3 · Man Dan FC.** lib/standings.ts kiểm tra tất cả kết quả bằng Zod. Lần cập nhật cuối của cùng một vòng thay bản trước. Sắp theo số vòng, chỉ đếm các trận thua liên tiếp từ cuối. Hòa và thắng đều ngắt chuỗi. Thứ hạng xét điểm, hiệu số, bàn thắng và thứ tự đăng ký. Khoảng cách điểm bằng điểm Man Dan trừ điểm đội hiện xếp áp chót. Khoảng cách hạng bằng hạng áp chót trừ hạng Man Dan. Tự chạy phát một vòng giả lập sau mỗi 8 giây và dừng ở vòng 7. Tin cổ động viên là nội dung hư cấu.

## Kiểm thử và phát hành

Chạy `npm run typecheck`, `npm run lint`, `npm test`, `npm run scan`, `npm run build`, `npx playwright install --no-shell chromium` và `npx playwright test`. Với preview đang chạy, mở terminal khác và chạy `npm run hw:qa`. Nhấn Enter để từ chối lưu. Dùng Lighthouse Accessibility trên cả hai URL, kiểm tra thêm bàn phím, tên nút và màn hình hẹp. [Lighthouse](https://developer.chrome.com/docs/lighthouse/accessibility/scoring) chỉ kiểm tra tự động một phần yêu cầu WCAG.

Workflow kiểm tra push và pull request. Riêng push lên main sau khi verify đạt sẽ build với base /Lab06/ và phát hành apps/web/dist bằng [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). API, DB và biến máy chủ nằm ngoài artifact.

## Cấu hình và giới hạn

Xem [.env.example](.env.example). VITE_* là dữ liệu công khai trong bundle. Chỉ định VITE_SENTRY_DSN ở apps/web/.env khi cần gửi dữ liệu từ bản production. [Sentry React](https://docs.sentry.io/platforms/javascript/guides/react/tracing/) lấy mẫu giao dịch 10%. Khi không có DSN có thể đọc performance.getEntriesByType("mark") lọc theo lab06: trong DevTools. LCP và INP dùng mili giây, [CLS](https://web.dev/articles/cls) không có đơn vị.

npm audit còn hai mục critical liên quan đến driver MongoDB của Mongoose 8. Bản lab từ chối SRV, timeoutMS và authMechanism qua URI. Chỉ chạy API trong môi trường thử cách ly. Cần nâng cấp và kiểm thử lại driver trước khi dùng dữ liệu thật. Xem [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).
