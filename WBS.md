# Phân công theo sản phẩm
|Ex|Mục tiêu|Đầu vào|Đầu ra|Phụ thuộc|Tiêu chí chấp nhận|
|---|---|---|---|---|---|
|0.1|Mount và auth|Email, mật khẩu|Dialog + observer|React, Firebase|Bàn phím mở/đóng, từ chối dữ liệu sai, hủy listener|
|0.2|Feed nhất quán|GET, inserted, bài vừa tạo|Stories, form, stream|0.1, Pusher|Một card mỗi ID, giữ delta khi GET về muộn|
|1.1|Tách binary|MIME, số byte, UID|Hợp đồng và adapter S3|0.2, AWS|Chữ ký ngắn hạn, kiểm tra metadata thật|
|1.2|Đăng bài có quyền|Token, file, caption|API và UI upload|1.1, MongoDB|401/400, chặn khác chủ, lỗi không báo thành công|
|2.1|Quét source|Đường dẫn tương đối|Hai tool stdio|TS, MCP 2|Có vị trí lỗi, che giá trị, chặn traversal|
|2.2|QA giới hạn|Feed local và kết quả scan|Snapshot, đề xuất, quyết định|2.1, AI SDK|Đạt trần thì dừng, từ chối không ghi, đóng trình duyệt|
|3.1|Tái lập kiểm thử|Lockfile và suite|CI|0.1–2.2|Cài sạch và chạy đủ từng gate|
|3.2|Năng lực nghề nghiệp|Mã nguồn và khảo sát|Phân tích kỹ năng|3.1|Đối chiếu sáu cặp khái niệm và ghi rõ số liệu chưa xác minh|
|HW1|Bảng tin trận đấu|Mốc thời gian, tài khoản và ảnh|Carousel và bài đăng|1.1–1.2|Đăng thật ở local, kiểm tra hai tab, khôi phục sau lỗi|
|HW2|QA có phê duyệt|Source, preview, fixture|Ba MCP tool và diff|2.1–2.2|Che giá trị, giới hạn 15 bước, từ chối không ghi|
|HW3|Theo dõi Man Dan FC|Các vòng đã kết thúc|Bảng hạng, chuỗi thua, tin cổ động viên|3.1, Pages|Đổi hạng 5→6→5, dừng đúng lúc, Lighthouse ≥95, truy cập URL công khai|
