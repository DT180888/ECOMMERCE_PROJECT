import { create } from "zustand";
import {
  AUTH_EXPIRED_EVENT,
  getStoredAccessToken,
  setStoredAccessToken,
} from "@/lib/http";
import { queryClient } from "@/lib/queryClient";
import { syncGuestCartToRemote } from "@/features/cart/syncGuestCart";
import { authApi } from "./api";
import type {
  AuthUser,
  ConfirmEmailSetPasswordPayload,
  LoginPayload,
  MeResponseDto,
} from "./types";

const SESSION_HINT_KEY = "storefront_has_session";

function hasSessionHint(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSessionHint(active: boolean): void {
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

export function mapMeToAuthUser(me: MeResponseDto): AuthUser {
  const email = me.email?.trim() || "";
  const fallbackName = email.split("@")[0] || "Khách hàng";
  const formattedFallback =
    fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1);
  return {
    id: me.id,
    email,
    displayName: me.fullName?.trim() || formattedFallback,
    roles: me.roles ?? [],
    permissions: me.permissions ?? [],
  };
}

interface AuthState {
  user: AuthUser | null;
  initialized: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  updateDisplayName: (fullName: string) => void;
  establishSession: (accessToken: string) => Promise<AuthUser>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  confirmEmailAndLogin: (
    payload: ConfirmEmailSetPasswordPayload
  ) => Promise<AuthUser>;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
}

let bootstrapPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  initialized: false,
  isLoading: false,

  setUser: (user) => set({ user }),

  updateDisplayName: (fullName) => {
    const current = get().user;
    if (!current || !fullName.trim()) return;
    set({ user: { ...current, displayName: fullName.trim() } });
  },

  establishSession: async (accessToken) => {
    setStoredAccessToken(accessToken);
    setSessionHint(true);
    const me = await authApi.getMe();
    const mapped = mapMeToAuthUser(me);
    set({ user: mapped, initialized: true, isLoading: false });
    await syncGuestCartToRemote();
    return mapped;
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await authApi.login(payload);
      if (!res?.access_token) {
        throw new Error("Không nhận được phiên đăng nhập từ máy chủ.");
      }
      return await get().establishSession(res.access_token);
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  confirmEmailAndLogin: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await authApi.confirmEmailAndSetPassword(payload);
      if (!res?.access_token) {
        throw new Error("Không thể khởi tạo phiên sau khi kích hoạt tài khoản.");
      }
      return await get().establishSession(res.access_token);
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  bootstrap: async () => {
    if (get().initialized) return;
    if (bootstrapPromise) return bootstrapPromise;

    bootstrapPromise = (async () => {
      try {
        const token = getStoredAccessToken();

        if (!token && !hasSessionHint()) {
          set({ user: null, initialized: true });
          return;
        }

        if (!token && hasSessionHint()) {
          try {
            const refreshRes = await authApi.refresh();
            if (refreshRes?.access_token) {
              await get().establishSession(refreshRes.access_token);
              return;
            }
          } catch {
            // refresh cookie expired
          }
          setSessionHint(false);
          setStoredAccessToken(null);
          set({ user: null, initialized: true });
          return;
        }

        try {
          const me = await authApi.getMe();
          setSessionHint(true);
          set({ user: mapMeToAuthUser(me), initialized: true });
          await syncGuestCartToRemote();
        } catch {
          setSessionHint(false);
          setStoredAccessToken(null);
          set({ user: null, initialized: true });
        }
      } finally {
        bootstrapPromise = null;
      }
    })();

    return bootstrapPromise;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network error on logout
    } finally {
      setSessionHint(false);
      setStoredAccessToken(null);
      queryClient.removeQueries({ queryKey: ["me"] });
      queryClient.removeQueries({ queryKey: ["checkout"] });
      set({ user: null, initialized: true });
    }
  },

  clearSession: () => {
    setSessionHint(false);
    setStoredAccessToken(null);
    queryClient.removeQueries({ queryKey: ["me"] });
    queryClient.removeQueries({ queryKey: ["checkout"] });
    set({ user: null, initialized: true });
  },
}));

if (typeof window !== "undefined") {
  window.addEventListener(AUTH_EXPIRED_EVENT, () => {
    useAuthStore.getState().clearSession();
  });
}
