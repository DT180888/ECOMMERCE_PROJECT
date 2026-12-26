import { create } from "zustand";
import { getStoredAccessToken, http, setStoredAccessToken } from "@/lib/http";
import type { AuthUser, LoginResponseDto, MeResponseDto } from "./types";

interface AuthState {
  user: AuthUser | null;
  initialized: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  bootstrap: () => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
  hasPermission: (permission: string) => boolean;
}

function hasCrmAccess(me: MeResponseDto): boolean {
  const roles = me.roles ?? [];
  const permissions = me.permissions ?? [];
  return (
    roles.some((r) => r.toLowerCase() !== "customer") || permissions.length > 0
  );
}

function mapMeToUser(me: MeResponseDto): AuthUser {
  const email = me.email ?? "admin@crm-admin.vn";
  const baseName = email.split("@")[0] || "Admin";
  return {
    id: me.id,
    email,
    name: baseName.charAt(0).toUpperCase() + baseName.slice(1),
    roles: me.roles ?? [],
    permissions: me.permissions ?? [],
  };
}

let bootstrapPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  initialized: false,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const loginRes = await http.post<LoginResponseDto>("/api/v1/auth/login", {
        email,
        password,
      });
      const token = loginRes.data.access_token;
      if (!token) {
        throw new Error("Không nhận được access token từ máy chủ.");
      }
      setStoredAccessToken(token);
      const meRes = await http.get<MeResponseDto>("/api/v1/auth/me");
      if (!hasCrmAccess(meRes.data)) {
        try {
          await http.post("/api/v1/auth/logout");
        } catch {
          // ignore
        }
        throw new Error("Tài khoản không có quyền truy cập CRM Admin.");
      }
      set({
        user: mapMeToUser(meRes.data),
        initialized: true,
        isLoading: false,
      });
    } catch (err) {
      setStoredAccessToken(null);
      set({ user: null, isLoading: false });
      throw err;
    }
  },

  bootstrap: async () => {
    if (get().initialized) return;
    if (bootstrapPromise) return bootstrapPromise;

    bootstrapPromise = (async () => {
      try {
        const token = getStoredAccessToken();
        if (!token) {
          try {
            const refreshRes = await http.post<LoginResponseDto>(
              "/api/v1/auth/refresh",
            );
            if (refreshRes.data?.access_token) {
              setStoredAccessToken(refreshRes.data.access_token);
              const meRes = await http.get<MeResponseDto>("/api/v1/auth/me");
              if (!hasCrmAccess(meRes.data)) {
                try {
                  await http.post("/api/v1/auth/logout");
                } catch {
                  // ignore
                }
                setStoredAccessToken(null);
                set({ user: null, initialized: true });
                return;
              }
              set({ user: mapMeToUser(meRes.data), initialized: true });
              return;
            }
          } catch {
            // no valid session
          }
          setStoredAccessToken(null);
          set({ user: null, initialized: true });
          return;
        }

        try {
          const meRes = await http.get<MeResponseDto>("/api/v1/auth/me");
          if (!hasCrmAccess(meRes.data)) {
            try {
              await http.post("/api/v1/auth/logout");
            } catch {
              // ignore
            }
            setStoredAccessToken(null);
            set({ user: null, initialized: true });
            return;
          }
          set({ user: mapMeToUser(meRes.data), initialized: true });
        } catch {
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
      await http.post("/api/v1/auth/logout");
    } catch {
      // ignore network error on logout
    } finally {
      setStoredAccessToken(null);
      set({ user: null, initialized: true });
    }
  },

  clearSession: () => {
    setStoredAccessToken(null);
    set({ user: null, initialized: true });
  },

  hasPermission: (permission) => {
    const user = get().user;
    if (!user) return false;
    if (user.roles.includes("Admin")) {
      return true;
    }
    return user.permissions.includes(permission);
  },
}));

if (typeof window !== "undefined") {
  window.addEventListener("crm:auth-expired", () => {
    useAuthStore.getState().clearSession();
  });
}
