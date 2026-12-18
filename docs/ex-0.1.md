# 0.1 · Vòng đời xác thực
main.tsx kiểm tra container rỗng rồi mount SPA một lần. StrictMode có thể gọi lại effect khi phát triển. Account chỉ đăng ký observer nếu có instance cấp module. Giá trị trả về của onAuthStateChanged là cleanup. Nhập email không đổi instance. useId tách nhãn giữa các lần mount. Dialog native quản lý focus và Escape. Zod kiểm tra khi submit kể cả Enter. Đăng nhập chấp nhận mật khẩu hiện hữu, đăng ký yêu cầu ít nhất 8 ký tự.

Để dùng thật, bật Email/Password trong Firebase Authentication, thêm host local được phép và điền bốn biến public vào apps/web/.env rồi khởi động lại Vite. Dùng hai module @firebase/app và @firebase/auth của Firebase JS SDK. Không đưa khóa Admin vào web. Nếu cấu hình thiếu, không gọi SDK và không cấp token giả. Không dùng mật khẩu thật trong demo.

Kiểm chứng bằng tests/unit/auth.test.ts và tests/e2e/auth.spec.ts. Test StrictMode dùng module thay thế trong Vite dev để đếm callback mà không gửi credential. Kết quả không xác nhận Firebase production.

Kết quả tại snapshot này: typecheck, lint, build, 1 Vitest và 2 E2E Chrome đạt. Trong dev đo 2 lần đăng ký và 1 cleanup sau gõ. npm audit báo 0 ở lock hiện tại. Rolldown cảnh báo directive use client của Lucide khi build SPA.
