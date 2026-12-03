import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5152"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "storefront_access_token";
export const AUTH_EXPIRED_EVENT = "storefront:auth-expired";

let memoryToken: string | null = null;

export function getStoredAccessToken(): string | null {
  if (memoryToken) return memoryToken;
  if (typeof window === "undefined") return null;
  try {
    memoryToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    return memoryToken;
  } catch {
    return null;
  }
}

export function setStoredAccessToken(token: string | null): void {
  memoryToken = token;
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface ApiEnvelope<T = unknown> {
  success?: boolean;
  data?: T;
  message?: string | null;
  errors?: unknown;
  error?: string;
}

export function extractApiErrorMessage(payload: unknown): string {
  if (!payload) return "Đã xảy ra lỗi kết nối máy chủ.";
  if (typeof payload === "string") return payload;

  if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;

    // 1. Parse IdentityError[] or validation errors before generic message
    const errors = obj.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      const messages = errors
        .map((entry) => {
          if (typeof entry === "string") return entry;
          if (entry && typeof entry === "object") {
            const desc = (entry as Record<string, unknown>).description;
            if (typeof desc === "string" && desc.trim()) return desc.trim();
            const msg = (entry as Record<string, unknown>).message;
            if (typeof msg === "string" && msg.trim()) return msg.trim();
          }
          return null;
        })
        .filter((x): x is string => Boolean(x));
      if (messages.length > 0) return messages.join(" ");
    } else if (errors && typeof errors === "object") {
      const errRecord = errors as Record<string, unknown>;
      if (typeof errRecord.error === "string" && errRecord.error.trim()) {
        return errRecord.error.trim();
      }
      const flat = Object.values(errRecord)
        .flatMap((val) => (Array.isArray(val) ? val : [val]))
        .filter((val): val is string => typeof val === "string" && val.trim().length > 0);
      if (flat.length > 0) return flat.join(" ");
    }

    if (typeof obj.error === "string" && obj.error.trim()) {
      return obj.error.trim();
    }

    if (typeof obj.message === "string" && obj.message.trim()) {
      return obj.message.trim();
    }

    if (typeof obj.title === "string" && obj.title.trim()) {
      return obj.title.trim();
    }
  }

  return "Yêu cầu không thành công. Vui lòng thử lại.";
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<ApiEnvelope<{ access_token?: string }> | { access_token?: string }>(
        `${API_BASE_URL}/api/v1/auth/refresh`,
        {},
        { withCredentials: true }
      )
      .then((res) => {
        const raw = res.data as Record<string, unknown>;
        const data =
          raw && typeof raw === "object" && "data" in raw && raw.data
            ? (raw.data as Record<string, unknown>)
            : raw;
        const nextToken =
          typeof data?.access_token === "string" ? data.access_token : null;
        setStoredAccessToken(nextToken);
        return nextToken;
      })
      .catch(() => {
        setStoredAccessToken(null);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        }
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

http.interceptors.response.use(
  (response) => {
    const body = response.data as ApiEnvelope | undefined;
    if (body && typeof body === "object" && "success" in body) {
      if (body.success === false) {
        return Promise.reject(new Error(extractApiErrorMessage(body)));
      }
      response.data =
        body.data !== null && body.data !== undefined
          ? body.data
          : (body.message ?? null);
    }
    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const reqUrl = (original?.url || "").toLowerCase();

    const isAuthEndpoint =
      reqUrl.includes("/api/v1/auth/login") ||
      reqUrl.includes("/api/v1/auth/refresh") ||
      reqUrl.includes("/api/v1/auth/register") ||
      reqUrl.includes("/api/v1/auth/confirm-email");

    if (status === 401 && original && !original._retried && !isAuthEndpoint) {
      original._retried = true;
      const nextToken = await refreshAccessTokenSingleFlight();
      if (nextToken) {
        original.headers.Authorization = `Bearer ${nextToken}`;
        return http(original);
      }
    }

    const message = error.response?.data
      ? extractApiErrorMessage(error.response.data)
      : error.message || "Không thể kết nối tới máy chủ.";

    return Promise.reject(new Error(message));
  }
);
