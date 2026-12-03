import { http } from "@/lib/http";
import type {
  ChangePasswordPayload,
  ConfirmEmailSetPasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponseDto,
  MeResponseDto,
  MessageResponseDto,
  RegisterPayload,
  ResetPasswordPayload,
} from "./types";

export const authApi = {
  login: async (payload: LoginPayload): Promise<LoginResponseDto> => {
    const res = await http.post<LoginResponseDto>("/api/v1/auth/login", payload);
    return res.data;
  },

  register: async (payload: RegisterPayload): Promise<string> => {
    const res = await http.post<MessageResponseDto | string>(
      "/api/v1/auth/register",
      payload
    );
    if (typeof res.data === "string") return res.data;
    return (
      res.data?.message ||
      "Vui lòng kiểm tra hộp thư email để kích hoạt tài khoản."
    );
  },

  confirmEmailAndSetPassword: async (
    payload: ConfirmEmailSetPasswordPayload
  ): Promise<LoginResponseDto> => {
    const res = await http.post<LoginResponseDto>(
      "/api/v1/auth/confirm-email-set-password",
      payload
    );
    return res.data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload): Promise<string> => {
    const res = await http.post<MessageResponseDto | string>(
      "/api/v1/auth/forgot-password",
      payload
    );
    if (typeof res.data === "string") return res.data;
    return (
      res.data?.message ||
      "Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi."
    );
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    await http.post("/api/v1/auth/reset-password", payload);
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await http.post("/api/v1/auth/change-password", payload);
  },

  getMe: async (): Promise<MeResponseDto> => {
    const res = await http.get<MeResponseDto>("/api/v1/auth/me");
    return res.data;
  },

  refresh: async (): Promise<LoginResponseDto> => {
    const res = await http.post<LoginResponseDto>("/api/v1/auth/refresh");
    return res.data;
  },

  logout: async (): Promise<void> => {
    await http.post("/api/v1/auth/logout");
  },
};
