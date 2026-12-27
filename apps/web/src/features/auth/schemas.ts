import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập địa chỉ email.")
  .email("Địa chỉ email không hợp lệ.");

export const passwordRule = z
  .string()
  .min(6, "Mật khẩu phải có ít nhất 6 ký tự.")
  .regex(/[a-z]/, "Mật khẩu cần chứa ít nhất 1 chữ cái thường (a-z).")
  .regex(/[0-9]/, "Mật khẩu cần chứa ít nhất 1 chữ số (0-9).");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: emailField,
});
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const setPasswordSchema = z
  .object({
    newPassword: passwordRule,
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu."),
  })
  .refine((val) => val.newPassword === val.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp.",
    path: ["confirmPassword"],
  });
export type SetPasswordFormValues = z.infer<typeof setPasswordSchema>;

export const forgotPasswordSchema = z.object({
  email: emailField,
});
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
