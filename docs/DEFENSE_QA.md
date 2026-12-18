# Bảo vệ Lab06 · 24521258
Trong phút đầu, vẽ luồng S3 ở [1.1](ex-1.1.md). Phút thứ hai tái hiện một lỗi trong AI_FAILURE_AUDIT. Phút cuối mở đúng diff và giải thích giới hạn.

1. **Tại sao kiểm tra root?** getElementById có thể trả null. Kiểm tra rõ ràng giúp strict thu hẹp kiểu và báo lỗi đúng chỗ.
2. **Đây có phải hydration?** Không. HTML chỉ có container trống, createRoot mount SPA. hydrateRoot dành cho markup do server render.
3. **Vì sao observer không chạy theo email?** Observer theo vòng đời instance auth cấp module. Form lấy dữ liệu lúc submit.
4. **StrictMode đăng ký hai lần có phải leak?** Trong dev có chu kỳ setup, cleanup, setup. Test đo còn đúng một listener.
5. **useId có làm key cho post được không?** Key phải đi theo dữ liệu, dùng post._id. useId liên kết label với control.
6. **Vì sao TS vẫn cần Zod?** Dữ liệu HTTP và Pusher có thể khác interface tại runtime. safeParse phân biệt nhánh lỗi.
7. **Biến nào có thể vào bundle?** VITE_ dùng ở client. Khóa lưu trữ và tài khoản dịch vụ chỉ ở backend.
8. **Enter và Escape hoạt động thế nào?** onSubmit bắt Enter, dialog modal xử lý Escape, khi đóng trả focus về nút mở.
9. **Vì sao GET đến trễ không mất bài?** Hook dùng updater hàm và nối phần thiếu vào cuối state hiện tại.
10. **Hai thông báo cùng ID thì sao?** merge trả nguyên mảng khi thấy ID. Đây là xử lý inserted, chưa đồng bộ chỉnh sửa.
11. **Đóng kết nối Pusher thế nào?** unbind_all trên channel riêng, bỏ error listener, unsubscribe và disconnect. AbortController hủy GET.
12. **Nút đã xem xác thực điều gì?** Chỉ là state trong card. Muốn xác minh chính thức cần vai trò và quyết định lưu trên server.
13. **FormData có được PUT không?** Dùng FormData đọc form. PUT trực tiếp File để giữ nguyên byte. Multipart để trình duyệt tạo boundary.
14. **Tại sao bỏ GridFS ở bài này?** Tách lưu lượng ảnh khỏi API và MongoDB. GridFS vẫn có trường hợp sử dụng với driver phù hợp.
15. **Ai quyết định tác giả?** Admin SDK verifyIdToken lấy UID. Schema strict từ chối authorUid và mediaUrl do client gửi.
16. **Vé khác URL ký thế nào?** Vé liên kết owner và metadata trong DB 10 phút. URL cấp quyền PUT trong 120 giây.
17. **Chặn ghi đè bằng gì?** If-None-Match * nằm trong chữ ký. Khi object đã tồn tại, PUT có điều kiện sẽ bị từ chối.
18. **Vì sao cần HEAD và Range?** HEAD so MIME, size và lấy ETag. GET 12 byte với If-Match kiểm tra prefix đúng phiên bản. Không chứng minh file an toàn tuyệt đối.
19. **Vì sao không soi buffer trong fileFilter?** Multer gọi filter trước storage. Với memoryStorage phải đặt limits rồi kiểm tra buffer sau.
20. **100% đã đăng bài chưa?** Chưa. XHR chỉ đo byte gửi. Phải kiểm tra status PUT và kết quả POST.
21. **Vì sao không tự retry cả chuỗi?** POST có thể đã ghi dù client timeout. Vé mới có thể tạo bài khác. Kiểm tra feed trước khi thử lại.
22. **Hai POST dùng cùng vé có nhân đôi không?** Post._id là UUID của vé, Mongo chặn khóa trùng. Chưa xử lý idempotency phân tán.
23. **Index gồm gì?** createdAt giảm dần, sau đó _id giảm dần để phân xử. Cần explain và benchmark mới biết thời gian.
24. **Express 5 xử lý reject ra sao?** Chuyển tới error middleware bốn tham số. Trả JSON giới hạn thông tin.
25. **Vì sao audit npm còn đỏ?** Mongoose 8 kéo driver 6.20.0. Guard URI tránh ba cấu hình liên quan, dependency vẫn bị đánh dấu.
26. **MCP ghi log ở đâu?** Server gửi stderr cho chẩn đoán. stdout chỉ chứa frame JSON-RPC. Client CLI mới in báo cáo.
27. **Tại sao không nhận đường dẫn bất kỳ?** Tool so khớp tên trong danh sách nội bộ, bỏ qua symlink. Không cho model đọc file cá nhân.
28. **Khi nào isError đúng?** Có finding theo yêu cầu Sprint 3 hoặc lỗi thực thi. scanned và rule giúp phân biệt.
29. **Tại sao agent dừng ở 15?** Trần thấp hơn trong contract và rubric cũng nằm trong giới hạn 20. SDK còn dừng khi chờ duyệt.
30. **AI có thể tự approve không?** Không có tool duyệt. Host đòi TTY và chuỗi APPROVE, chỉ tạo file diff mới.
31. **Playwright MCP khác Test ở đâu?** MCP cung cấp snapshot cho client. Test chạy kịch bản assertion và trả exit code cho CI.
32. **Ảnh ARIA chứng nhận WCAG không?** Không. Cần kiểm tra bàn phím, đọc màn hình, tương phản và nhiều tiêu chí khác.
33. **Định nghĩa CI xanh ở đây?** Đủ bước từ npm ci đến browser test trong một run gắn đúng SHA. Chưa có CD tự triển khai.
