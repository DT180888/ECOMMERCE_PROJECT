"use client";

import { create } from "zustand";
import { getQueryClient } from "@/lib/queryClient";
import { createAxiosHttpTransport } from "./http-transport";
import type {
  AuthUser,
  ChangePasswordPayload,
  ConfirmEmailSetPasswordPayload,
  ForgotPasswordPayload,
  HttpTransport,
  LoginPayload,
  LoginResponseDto,
  MeResponseDto,
  RegisterPayload,
  ResetPasswordPayload,
} from "./types";

const SESSION_HINT_KEY = "storefront_has_session";

function readSessionHint(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSessionHint(active: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, "1");
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function mapMeToUser(me: MeResponseDto): AuthUser {
  const email = me.email?.trim() || "";
  const rawName = email.split("@")[0] || "Khách hàng";
  const fallback = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  return {
    id: me.id,
    email,
    displayName: me.fullName?.trim() || fallback,
    roles: me.roles ?? [],
    permissions: me.permissions ?? [],
  };
}

export const transport: HttpTransport = createAxiosHttpTransport();

const postAuthHooks = new Set<() => Promise<void> | void>();

export function registerPostAuthHook(hook: () => Promise<void> | void): () => void {
  postAuthHooks.add(hook);
  return () => {
    postAuthHooks.delete(hook);
  };
}

async function runPostAuthHooks() {
  for (const hook of postAuthHooks) {
    try {
      await hook();
    } catch {
      // keep login resilient even if guest cart merge fails
    }
  }
}

interface SessionState {
  user: AuthUser | null;
  initialized: boolean;
  isLoading: boolean;
  bootstrap: () => Promise<void>;
  establishSession: (accessToken: string) => Promise<AuthUser>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<string>;
  confirmEmailAndLogin: (payload: ConfirmEmailSetPasswordPayload) => Promise<AuthUser>;
  forgotPassword: (payload: ForgotPasswordPayload) => Promise<string>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<void>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
  updateDisplayName: (fullName: string) => void;
}

let bootstrapPromise: Promise<void> | null = null;

export const useSession = create<SessionState>((set, get) => ({
  user: null,
  initialized: false,
  isLoading: false,

  updateDisplayName: (fullName) => {
    const current = get().user;
    if (!current || !fullName.trim()) return;
    set({ user: { ...current, displayName: fullName.trim() } });
  },

  clearSession: () => {
    transport.setAccessToken(null);
    writeSessionHint(false);
    set({ user: null, initialized: true, isLoading: false });
    getQueryClient().clear();
  },

  establishSession: async (accessToken) => {
    transport.setAccessToken(accessToken);
    writeSessionHint(true);
    const me = await transport.get<MeResponseDto>("/api/v1/auth/me");
    const user = mapMeToUser(me);
    set({ user, initialized: true, isLoading: false });
    await runPostAuthHooks();
    return user;
  },

  bootstrap: async () => {
    if (get().initialized) return;
    if (bootstrapPromise) return bootstrapPromise;

    bootstrapPromise = (async () => {
      if (!transport.getAccessToken() && !readSessionHint()) {
        set({ user: null, initialized: true, isLoading: false });
        return;
      }

      set({ isLoading: true });
      try {
        if (!transport.getAccessToken()) {
          const refreshed = await transport.post<LoginResponseDto>("/api/v1/auth/refresh");
          if (!refreshed?.access_token) {
            throw new Error("Empty refresh token");
          }
          transport.setAccessToken(refreshed.access_token);
        }
        const me = await transport.get<MeResponseDto>("/api/v1/auth/me");
        set({ user: mapMeToUser(me), initialized: true, isLoading: false });
      } catch {
        transport.setAccessToken(null);
        writeSessionHint(false);
        set({ user: null, initialized: true, isLoading: false });
      } finally {
        bootstrapPromise = null;
      }
    })();

    return bootstrapPromise;
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await transport.post<LoginResponseDto>("/api/v1/auth/login", payload);
      if (!res?.access_token) {
        throw new Error("Không nhận được phiên đăng nhập từ máy chủ.");
      }
      return await get().establishSession(res.access_token);
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  register: async (payload) => {
    const res = await transport.post<{ message?: string } | string>(
      "/api/v1/auth/register",
      payload,
    );
    if (typeof res === "string") return res;
    return res?.message || "Vui lòng kiểm tra hộp thư email để kích hoạt tài khoản.";
  },

  confirmEmailAndLogin: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await transport.post<LoginResponseDto>(
        "/api/v1/auth/confirm-email-set-password",
        payload,
      );
      if (!res?.access_token) {
        throw new Error("Không thể khởi tạo phiên sau khi kích hoạt tài khoản.");
      }
      return await get().establishSession(res.access_token);
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  forgotPassword: async (payload) => {
    const res = await transport.post<{ message?: string } | string>(
      "/api/v1/auth/forgot-password",
      payload,
    );
    if (typeof res === "string") return res;
    return res?.message || "Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi.";
  },

  resetPassword: async (payload) => {
    await transport.post("/api/v1/auth/reset-password", payload);
  },

  changePassword: async (payload) => {
    await transport.post("/api/v1/auth/change-password", payload);
  },

  logout: async () => {
    try {
      await transport.post("/api/v1/auth/logout");
    } finally {
      get().clearSession();
    }
  },
}));

if (typeof window !== "undefined") {
  transport.onSessionExpired(() => {
    useSession.getState().clearSession();
  });
}
