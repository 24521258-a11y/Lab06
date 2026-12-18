# Lab06 · 24521258 · 18/12/2026
Đã thực hiện cả 8 Exercise và ba Sprint. PASS ở đây đánh giá tiêu chí có thể chạy trong lab, gồm các adapter được cho phép. Chạy dịch vụ live bên ngoài là hạng mục riêng. Số Vitest và E2E là tổng ở từng mốc, không cộng dồn giữa các hàng. SHA trỏ tới commit chức năng trước khi bổ sung ảnh và báo cáo.

|Exercise|Branch|Implemented features|Identified traps|Tests executed|Result|Commit SHA|Remaining issues|
|---|---|---|---|---|---|---|---|
|0.1|[ex-0.1](https://github.com/24521258-a11y/Lab06/tree/ex-0.1)|Strict, dialog, Firebase|VITE, mount, observer|1 unit, 2 E2E|PASS|9fa32af|Chưa xác thực thật|
|0.2|[ex-0.2](https://github.com/24521258-a11y/Lab06/tree/ex-0.2)|Feed, FormData, Pusher|Trùng ID, GET trễ, quyền Verify|3 unit, 3 E2E|PASS|a1885b1|Pusher dùng adapter|
|1.1|[ex-1.1](https://github.com/24521258-a11y/Lab06/tree/ex-1.1)|Ký S3, kiểm tra HEAD, Range|GridFS, CORS, MIME|6 unit, 3 E2E|PASS|6dc17d1|Ký offline, chưa thử bucket|
|1.2|[ex-1.2](https://github.com/24521258-a11y/Lab06/tree/ex-1.2)|Express, Mongo, XHR|Giả UID, size sai, lỗi HTTP|21 unit/API, 5 E2E|PASS|dcb6fe5|Adapter, rủi ro driver giảm ở 69dc648|
|2.1|[ex-2.1](https://github.com/24521258-a11y/Lab06/tree/ex-2.1)|Hai tool MCP v2|Clean giả, traversal, false positive|29 unit, 5 E2E, stdio|PASS|acbd93a|Phân tích tĩnh có giới hạn|
|2.2|[ex-2.2](https://github.com/24521258-a11y/Lab06/tree/ex-2.2)|ToolLoopAgent, 2 browser MCP|15/20, approval, pageId|34 unit, 6 E2E, QA|PASS|244c400|Model test, chỉ xuất diff sau duyệt|
|3.1|[ex-3.1](https://github.com/24521258-a11y/Lab06/tree/ex-3.1)|CI Ubuntu|Lock đa nền tảng|Cài sạch và [Actions](https://github.com/24521258-a11y/Lab06/actions/runs/50251843372)|PASS|42ad8d0|Hai cảnh báo critical từ npm audit|
|3.2|[ex-3.2](https://github.com/24521258-a11y/Lab06/tree/ex-3.2)|10 năng lực, 6 so sánh, 33 câu|Số liệu nhầm ngữ cảnh|Rà nguồn, link, 34 unit, 6 E2E|PASS|a5fd44c|Không xác nhận mọi tỷ lệ trên slide|

## Bằng chứng và phạm vi
- [Đối chiếu 24 mục](../ASSIGNMENT_AUDIT.md) gồm 22 bẫy. Kiến thức mới cần nắm là kiểm tra strict và runtime, PUT có điều kiện, MCP v2 stdio, kiểm soát phê duyệt và CI. Không làm Homework, Bonus A1–A4, Pulse, hệ phân tán hoặc triển khai observability.
- [Bốn lỗi AI](../AI_FAILURE_AUDIT.md) gồm stream không có destroy, middleware bỏ quên next, regex nhận nhầm autocomplete và DevTools thiếu pageId. Fixture lỗi cố ý được tách riêng.
- [Cách chạy Mac arm64, cấu hình và bảo mật](../README.md) cùng [nhật ký thực thi](../EXECUTION_LOG.md). Firebase live, S3/CDN, MongoDB thật, Pusher live và LLM thật có trạng thái NOT_RUN. Để chạy live cần cấu hình dịch vụ tương ứng, model thật cần truyền provider vào reviewer. Không có ảnh upload cloud thành công.
- [Bảo vệ](DEFENSE_QA.md) tập trung vào ai cấp quyền ghi, lúc nào xác nhận upload, xử lý race, giới hạn scanner, quyền người duyệt và điều kiện kết luận CI.

## Ảnh kiểm chứng
[Đăng nhập](screenshots/ex-0.1-login.png) · [Đăng ký và lỗi](screenshots/ex-0.1-register.png) · [Stories, feed và tương tác](screenshots/ex-0.2-feed.png) · [API](screenshots/ex-1.2-api.png) · [Lỗi file](screenshots/ex-1.2-validation.png) · [Hai tool MCP](screenshots/ex-2.1-mcp.png) · [QA từ chối](screenshots/ex-2.2-qa.png) · [Vitest](screenshots/ex-3.1-vitest.png) · [Playwright](screenshots/ex-3.1-playwright.png) · [Actions](screenshots/ex-3.1-actions.png) · [Nhánh và lịch sử trước tích hợp](screenshots/ex-3.2-history.png)
