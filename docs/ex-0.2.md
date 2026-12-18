# 0.2 · Sprint 1
Feed.tsx ghép StoriesStrip, EvidenceUploadForm và PostStream. Hai bài tĩnh và bản đồ SVG tự vẽ chỉ minh họa. Đã xem (Verify) là dấu cá nhân tạm thời và nút chia sẻ sao chép liên kết tới ID trên trang, lần nhấn nữa chỉ bỏ trạng thái nút. Bản ghi thật phải qua PostSchema. Ảnh demo dùng tài nguyên local riêng.

useSocialFeed đăng ký một channel chuyên biệt trước GET, bỏ sự kiện sai và dùng set với hàm tính từ state mới nhất. Delta và kết quả đăng bài thêm đầu, GET đến muộn nối phần còn thiếu ở cuối. Mỗi ID giữ bản đầu tiên vì chỉ xử lý inserted. Unmount hủy GET và giải phóng listener, channel, connection. Chưa bảo đảm bắt kịp khoảng trống khi mất mạng. Không có hàng đợi offline.

Chạy npm test cho chuỗi a → b,c,b → GET a,d và cleanup. Dùng npx playwright test cho Space, clipboard và viewport hẹp. VITE_LIVE_FEED=true bật GET, hai biến PUSHER public bật inserted. Ở mốc này form chỉ đọc File bằng FormData, chưa truyền binary.

Đạt 3 Vitest và 3 Playwright trên Chrome, cả typecheck, lint và build. Không thấy console warning/error ở flow tương tác. Chưa gọi dịch vụ Pusher thật.
