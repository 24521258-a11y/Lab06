# 3.2 · Năng lực kỹ sư web có thể trình bày bằng mã

|Năng lực|Ví dụ và cách kiểm tra|
|---|---|
|TypeScript strict|Xem nhánh kiểm tra root ở main.tsx. Union kiểu stream khiến tsc phát hiện F01 ngay trước khi chạy.|
|Runtime validation|Thử gửi size bằng chuỗi, 0 hoặc số lẻ. Sign.safeParse trả nhánh lỗi và route trả 400.|
|Kiến trúc React|Feed tổ chức các component hiển thị. Hook sở hữu GET và realtime. Card giữ toggle cục bộ, dùng key theo dữ liệu.|
|Bảo mật backend|Không cho người gửi quyết định UID, key hoặc URL. Đọc lại metadata object và giới hạn cấu hình driver.|
|Tự động kiểm thử|Vitest ép lỗi từng tầng, Supertest chạy HTTP, Playwright kiểm tra phản hồi trên trang và cleanup.|
|CI/CD|CI tái lập gate trên Ubuntu theo SHA. CD cần thêm môi trường triển khai, quản lý secret, rollback và theo dõi. Lab dừng ở CI.|
|Kiểm chứng AI|Giữ input và đoạn sai, tái hiện, tra SDK thật, sửa và khóa bằng test. Xem F03 về false positive.|
|MCP|Tách transport khỏi logic scan, kiểm tra JSON có cấu trúc, khôi phục sau path không hợp lệ.|
|Accessibility|Dùng dialog, label, button, focus-visible và aria-pressed. Kiểm tra bàn phím cùng cây ARIA, cần thêm rà soát thủ công.|
|Observability|Nếu triển khai thật, theo dõi lỗi theo giai đoạn ký, PUT, tạo bài, p95 latency và tỷ lệ timeout. Gắn request ID, loại token và URL ký khỏi log. LCP phản ánh tải nội dung chính, INP phản hồi tương tác, CLS độ dịch chuyển bố cục. Không tích hợp RUM vào bài.|

## Sáu so sánh để bảo vệ
|Cặp|Khác biệt có thể kiểm tra|
|---|---|
|Vibe Coding và Verified Engineering|Thấy giao diện chạy có thể bỏ qua lỗi 503. Quy trình kiểm chứng ép PUT thất bại rồi kiểm tra không có thông báo thành công và nút được bật lại.|
|Mã AI và mã đã xác minh thủ công|Nguồn sinh mã và độ tin cậy là hai thuộc tính độc lập. Người review cần đọc diff, hiểu giả định và đối chiếu kết quả, kể cả với mã tự viết.|
|Compile time và runtime|TS bảo vệ lời gọi giữa module khi biên dịch. Zod kiểm tra body thật và payload Pusher trước khi đổi state.|
|Unit và E2E|Unit cô lập merge để thay thứ tự sự kiện. E2E phát hiện lỗi focus và nhãn khi DOM thật được render, tốn thời gian hơn.|
|WebMCP và custom MCP|WebMCP để trang cung cấp thao tác cho tác nhân trong trình duyệt. Server stdio của lab cung cấp công cụ cho client lập trình bên ngoài trang.|
|Signed và server upload|PUT trực tiếp giảm tải máy chủ nhưng đòi CORS, quyền và xác nhận sau upload. Proxy server có thể kiểm tra khi nhận và phải giới hạn bộ nhớ, băng thông.|

## Kiểm chứng số liệu ngày 18/12/2026
- [Stack Overflow AI 2026](https://survey.stackoverflow.co/2026/ai) có 69,3% (8.402 người) ở mục tạo mã trong lĩnh vực quen thuộc. Mệnh đề trên slide gắn con số này với mã gần đúng nhưng sai thuộc UNVERIFIED_CLAIM. [Khảo sát 2025](https://survey.stackoverflow.co/2025/ai) có câu hỏi về sự khó chịu này với 66%. Không chuyển số giữa hai năm. 48% ở phần AI 2026 liên quan khả năng dễ kiểm tra câu trả lời. Chưa xác nhận tỷ lệ tech lead chỉ tin PR có test.
- [Stack Overflow Technology 2026](https://survey.stackoverflow.co/2026/technology) nêu PostgreSQL 57,9% (6.984 người) trong bảng khảo sát. Không suy rộng thành thị phần toàn ngành. Số liệu Zod 78% và Vite 92% ở slide chưa có mẫu và câu hỏi đối chiếu được, giữ UNVERIFIED_CLAIM.
- [GitHub, tháng 1/2026](https://github.blog/ai-and-ml/llms/why-ai-is-pushing-developers-toward-typed-languages/) dẫn Octoverse **2025** về TypeScript lên đầu từ tháng 8/2025. Không đủ căn cứ gán thứ hạng cho báo cáo 2026 hoặc suy ra mọi dự án đều dùng strict.
- [Stanford Digital Economy Lab, tháng 8/2026](https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf) mô tả mức việc làm của nhóm 22–25 trong các nghề phơi nhiễm AI thấp hơn 19% so với kịch bản theo kịp nhóm ít phơi nhiễm. Đây là khoảng cách tương đối trong dữ liệu quan sát. Không thể diễn giải thành mức giảm tuyệt đối số lượt tuyển mới riêng ngành phần mềm hoặc nguyên nhân chắc chắn do AI.
- [DORA, tháng 3/2026](https://dora.dev/insights/balancing-ai-tensions/) thảo luận chi phí kiểm chứng và dẫn kết quả 2025 về mối liên hệ giữa việc dùng AI, thông lượng và bất ổn. Chưa xác nhận cách dẫn “DORA 2026 ROI Report” ở trang 46 hay con số nhân quả. Không dùng số PR AI trên trang 3 để ước lượng năng suất.

Kết quả bài lý thuyết gồm đối chiếu nguồn, sáu cặp so sánh và [33 câu hỏi](DEFENSE_QA.md). Có thể kiểm tra từ commit và các bài test, không quy đổi thành cam kết việc làm.
