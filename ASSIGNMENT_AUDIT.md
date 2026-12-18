# Đối chiếu Lab 6 Web.pdf • 46 trang • 18/12/2026
Số trang theo PDF. Diễn giải yêu cầu theo ngữ nghĩa vì một số toán tử trong văn bản trích xuất bị thay glyph. Phạm vi do sinh viên chọn ưu tiên hơn các phần bài tập về nhà. Bằng chứng chạy nằm trong EXECUTION_LOG và docs từng bài.

| ID | Slide | Original requirement | Classification | Identified issue | Explanation | Proposed solution | Evidence |
|---|---|---|---|---|---|---|---|
|01|7|Cách ly credential bằng VITE_*|TECHNICAL_ERROR|Lộ bundle|Vite thay biến tại build, cấu hình Firebase web công khai khác khóa Admin|Chỉ public config phía web, IAM và ADC ở server|[Vite](https://vite.dev/guide/env-and-mode), [Firebase](https://firebase.google.com/docs/projects/api-keys)|
|02|7,23,33|createRoot hydration|TECHNICAL_ERROR|Sai tên thao tác|SPA mount DOM trống, hydrateRoot nối markup SSR, render cũ bị xóa|Kiểm tra container rồi createRoot|[React](https://react.dev/reference/react-dom/client/createRoot)|
|03|7|Bỏ đăng ký theo username|VALID_REQUIREMENT|Dễ lặp khi gõ|StrictMode thử setup và cleanup thêm trong dev|Một observer theo instance, trả unsubscribe|[Effect](https://react.dev/reference/react/useEffect)|
|04|8,24|FormData và PUT|VALID_REQUIREMENT|Hai định dạng|Multipart tự có boundary, thêm wrapper đổi bytes|Đọc form bằng FormData, PUT File|[MDN](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects)|
|05|8,23,28|Prepend inserted|INCOMPLETE_REQUIREMENT|GET về sau có thể xóa delta|Local và event cùng ID|Gộp hàm thuần theo ID, hủy listener và request|Mẫu slide 23 chỉ nhận initialPosts|
|06|2,10|Loại GridFS|TECHNICAL_ERROR|Đánh đồng wrapper và đặc tả|Driver vẫn hỗ trợ chunks, chi phí phụ thuộc workload|S3 giảm lưu lượng binary qua API và DB|[MongoDB](https://www.mongodb.com/docs/manual/core/gridfs/)|
|07|4,11,28,33|Magic bytes trong fileFilter và vá 2.3|TECHNICAL_ERROR|Buffer chưa có, sai mô tả advisory|npm pack multer@2.5.0 lib/make-middleware.js dòng 358 gọi filter, 384 gắn stream, 392 gọi storage. GHSA nêu bypass giới hạn khi filter async, vá 2.3.0. Còn advisory mới hơn|Nếu proxy avatar đặt limits trước và kiểm tra buffer sau memoryStorage. Bài này chỉ PUT và đọc Range|[GHSA](https://github.com/expressjs/multer/security/advisories/GHSA-qvfw-j98x-7q72), [advisories](https://github.com/expressjs/multer/security/advisories)|
|08|25|size.max|INCOMPLETE_REQUIREMENT|Nhận âm, 0 và số lẻ|Giới hạn trên chưa đủ, parse throw cần ánh xạ|int positive max 5242880 và MIME enum, 400|[Zod](https://zod.dev/api)|
|09|24|await fetch rồi reset|TECHNICAL_ERROR|HTTP lỗi vẫn resolve|Có thể bỏ qua lỗi hoặc kẹt busy|Kiểm tra cả ba status và finally|[MDN](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)|
|10|24|Thanh tiến độ|INCOMPLETE_REQUIREMENT|Không gọi setProgress|Khai báo state không đo byte|XHR upload progress|[XHR](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/upload)|
|11|12,25|region auto|NEEDS_EXTERNAL_CONFIGURATION|Thiếu endpoint R2 và quyền|Còn cần bucket, CORS và đường đọc|S3 AWS theo region thật, credentials chain, CDN HTTPS|[S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)|
|12|10,24,25|Lưu URL sau PUT|INCOMPLETE_REQUIREMENT|Client thay URL hoặc khai sai size|Ký không chứng minh upload xong|Vé theo UID, kiểm tra object, URL từ server|[HEAD](https://docs.aws.amazon.com/AmazonS3/latest/API/API_HeadObject.html)|
|13|11,25|Compound dưới 1 ms|TECHNICAL_ERROR|createdAt đơn trường|lean giảm chi phí hydrate, thời gian tùy tải|Thêm _id phân xử, cần explain và benchmark|[Indexes](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/)|
|14|17,26|Scan trả Clean|TECHNICAL_ERROR|Logic chỉ là comment|Không tìm bất kỳ mẫu nào|Quét thật, che giá trị, fixture|Đối chiếu 26 với 17|
|15|13,26,28|MCP 2026-07-28|NEW_REQUIRED_KNOWLEDGE|Mẫu thiếu outputSchema|npm view server 2.6.0 có ./stdio|registerTool, Zod 4, structuredContent, isError|[SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/)|
|16|14,27,33|20 và 15 bước, toolApproval|CONTRADICTORY_REQUIREMENT|Trần khác nhau, API phụ thuộc SDK|Dừng khi cần duyệt, không để model xác nhận|Chọn trần 15 và needsApproval, kiểm chứng trên SDK cài|[AI SDK](https://ai-sdk.dev/docs/agents/loop-control)|
|17|14,31|page.accessibility.snapshot|TECHNICAL_ERROR|API cũ|Cây accessibility không đo toàn bộ WCAG|locator.ariaSnapshot và phím|[Playwright](https://playwright.dev/docs/api/class-locator#locator-aria-snapshot)|
|18|26,31|dir và url tùy ý|INCOMPLETE_REQUIREMENT|Thoát root và nội mạng|z.string không phân quyền|Cố định root, từ chối link, chỉ app local|Schema slide 26 và 31|
|19|39,44|AA cần 44px|TECHNICAL_ERROR|Lẫn cấp độ|AA 24×24 CSS px có ngoại lệ như khoảng cách, AAA 44×44 có ngoại lệ|Chọn 44 cho UX|[AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)|
|20|18–21,29–33|Homework 1–3 và 4–6, audit 15%|CONTRADICTORY_REQUIREMENT|Bốn nhóm 25 đã đủ 100|Chưa rõ 15% nằm ở đâu|Giữ nguyên mô tả, chờ giảng viên xác nhận|18,29,33|
|21|3,15,16,46|Tỷ lệ tuyển dụng và công cụ|UNVERIFIED_CLAIM|Thiếu mẫu và mẫu số|Stanford đo việc làm tương đối, không đo tuyển mới riêng software|Tách nguồn theo từng mệnh đề ở 3.2|[Stanford](https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf)|
|22|9,30|Verify bằng toggle|INCOMPLETE_REQUIREMENT|Không xác minh chứng cứ|State chỉ có trong trình duyệt|Ghi nhãn demo, moderator cần quyền server|Mẫu useState slide 30|
|23|2,34|React và Bearer|PREVIOUSLY_LEARNED|Độ sâu khác nhau|Lab05 đã mount và xác thực chat|Kế thừa, thêm strict và schema|[Lab05](https://github.com/24521258-a11y/Lab05/blob/ex-2.2/server/src/chat/router.js)|
|24|5,19–21,30–32,36–46|Bài nhà và capstone|ADVANCED_NOT_REQUIRED|Ngoài 8 bài|Không cần queue offline, polyglot, cluster, Sentry, tracker, Pulse|Chỉ đọc đối chiếu|Phạm vi đề nghị mục 2|

### Kết quả đối chiếu sau khi cài
- 15,16. Đã gọi stdio SDK v2.6.0. AI 7.1.14 có isStepCount và needsApproval tại tool. Không dùng object toolApproval trong config. MockLanguageModelV3 đã ép vòng lặp dừng ở 15.
- 17. Type declaration Playwright 1.66.1 không còn thuộc tính accessibility của Page. locator.ariaSnapshot chạy trên feed. DevTools MCP 1.17.0 yêu cầu pageId.
- 21. Xem [đối chiếu từng số](docs/ex-3.2.md). Hai số 69,3% và 19% có ngữ cảnh đo khác cách diễn giải trên slide.
