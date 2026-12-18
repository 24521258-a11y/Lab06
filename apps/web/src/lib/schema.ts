import { z } from "zod";
export const credentials = z.object({
  email: z.email("Email chưa hợp lệ."),
  password: z.string().min(1, "Nhập mật khẩu."),
});
export const registration = credentials.extend({
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự."),
});
