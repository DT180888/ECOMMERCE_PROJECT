import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const baseURL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, "") ||
  "http://localhost:5152";

const LEGACY_ACCESS_TOKEN_KEY = "crm_admin_access_token";

let inMemoryAccessToken: string | null = null;

if (typeof window !== "undefined") {
  try {
    window.localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getStoredAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setStoredAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export const http = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Client-App": "crm",
  },
});

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Client-App": "crm",
  },
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let subscribers: Array<(token: string | null) => void> = [];

function notifySubscribers(token: string | null) {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
}

function extractApiErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const obj = data as Record<string, unknown>;
  if (obj.errors) {
    if (typeof obj.errors === "string" && obj.errors.trim()) return obj.errors;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      const first = obj.errors[0];
      if (typeof first === "string" && first.trim()) return first;
      if (first && typeof first === "object") {
        const rec = first as Record<string, unknown>;
        if (typeof rec.description === "string" && rec.description.trim()) return rec.description;
        if (typeof rec.message === "string" && rec.message.trim()) return rec.message;
      }
    }
    if (typeof obj.errors === "object" && !Array.isArray(obj.errors)) {
      const errs = obj.errors as Record<string, unknown>;
      if (typeof errs.message === "string" && errs.message.trim()) return errs.message;
      const firstKey = Object.keys(errs)[0];
      if (firstKey) {
        const val = errs[firstKey];
        if (Array.isArray(val) && typeof val[0] === "string") return val[0];
        if (typeof val === "string" && val.trim()) return val;
      }
    }
  }
  if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  if (typeof obj.error === "string" && obj.error.trim()) return obj.error;
  return fallback;
}

http.interceptors.response.use(
  (response) => {
    const payload = response.data as Record<string, unknown> | undefined;
    if (payload && typeof payload === "object" && "success" in payload) {
      if (payload.success === false) {
        const msg = extractApiErrorMessage(payload, "Yêu cầu thất bại.");
        return Promise.reject(new Error(msg));
      }
      if ("data" in payload && payload.data !== undefined) {
        if (payload.data === null && typeof payload.message === "string" && payload.message.trim()) {
          response.data = payload.message;
        } else {
          response.data = payload.data;
        }
      }
    }
    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    if (error.response?.data) {
      error.message = extractApiErrorMessage(error.response.data, error.message);
    }

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/api/v1/auth/login") &&
      !original.url?.includes("/api/v1/auth/refresh")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribers.push((token) => {
            if (!token) {
              reject(error);
              return;
            }
            original.headers.Authorization = `Bearer ${token}`;
            resolve(http(original));
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await refreshClient.post("/api/v1/auth/refresh");
        const envelope = refreshRes.data as {
          success?: boolean;
          data?: { access_token?: string };
          access_token?: string;
        };
        const newToken = envelope?.data?.access_token ?? envelope?.access_token ?? null;

        if (!newToken) {
          throw new Error("Phiên đăng nhập đã hết hạn.");
        }

        setStoredAccessToken(newToken);
        notifySubscribers(newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return http(original);
      } catch (refreshErr) {
        setStoredAccessToken(null);
        notifySubscribers(null);
        window.dispatchEvent(new CustomEvent("crm:auth-expired"));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
