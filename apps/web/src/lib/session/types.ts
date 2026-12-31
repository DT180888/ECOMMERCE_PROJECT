export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
}

export interface ConfirmEmailSetPasswordPayload {
  userId: string;
  token: string;
  newPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  userId: string;
  token: string;
  newPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface LoginResponseDto {
  access_token: string;
  token_type?: string;
  expires_in?: number;
}

export interface MeResponseDto {
  id: string;
  email?: string | null;
  fullName?: string | null;
  roles?: string[];
  permissions?: string[];
}

export interface HttpTransport {
  get<T>(url: string, config?: { params?: Record<string, unknown> }): Promise<T>;
  post<T>(
    url: string,
    data?: unknown,
    config?: { headers?: Record<string, string> },
  ): Promise<T>;
  put<T>(url: string, data?: unknown): Promise<T>;
  patch<T>(url: string, data?: unknown): Promise<T>;
  delete<T>(url: string): Promise<T>;
  setAccessToken(token: string | null): void;
  getAccessToken(): string | null;
  onSessionExpired(listener: () => void): () => void;
}
