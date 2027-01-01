# Các bước kiểm chứng theo thứ tự
1. **0.1** Bật strict → kiểm tra root → tách auth public → parse hai form → đếm subscription khi gõ → thử Escape.
2. **0.2** Khai báo Post → parse từng delta → gộp theo ID → chèn xen GET và local → kiểm tra unbind → thử phím trên mobile.
3. **1.1** Chốt bucket và CORS → sinh key → ký PUT → kiểm tra header chữ ký offline → đọc HEAD và phần đầu ảnh → vẽ luồng.
4. **1.2** Xác minh token → parse body → lưu vé → PUT bằng XHR → đối chiếu vé với object → ghi DB → phát delta → ép lỗi từng tầng và thử lại.
5. **2.1** Xác định root → chặn link và đường dẫn lạ → đọc ignore → quét mẫu và JSX → đóng gói structuredContent → gọi stdio với fixture.
6. **2.2** Giới hạn origin → đọc snapshot và console → phân tích finding → trình thay đổi → từ chối mặc định → kiểm tra lại → thử vòng lặp đến trần.
7. **3.1** Cài sạch → chạy từng gate → cấu hình workflow → đối chiếu SHA và trạng thái run.
8. **3.2** Đối chiếu khảo sát với mẫu đo → lập sáu so sánh → liên hệ với mã nguồn.

## Homework
1. **HW1** Đọc mốc → đăng ký trên emulator → kiểm tra ảnh → xin chữ ký → theo dõi PUT → chờ POST → so khớp hai tab và tải lại. Kiểm tra cả nhánh lỗi.
2. **HW2** Quét AST và .env → mở preview local → đọc cây truy cập → đếm lỗi → đề xuất diff cho fixture → chờ người duyệt → kiểm tra không ghi ngoài quyền.
3. **HW3** Xác thực tỉ số → loại vòng trùng → xếp hạng → tính khoảng cách với đội áp chót → cập nhật tin sau trận → kiểm tra tự chạy và tạm dừng → đo Lighthouse → triển khai Pages.
