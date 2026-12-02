// packages/shared-utils/src/axiosClient.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { getAccessToken, setAccessToken } from "./auth";

// @ts-ignore
const baseURL = import.meta.env.VITE_API_BASE_URL;

// Client chính cho app
export const axiosClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Client "thô" chỉ dùng để refresh, tránh vòng lặp interceptor
const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// === Gắn Authorization trước mỗi request ===
axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// === Refresh logic: single-flight + queue subscribers ===
let isRefreshing = false;
let queue: Array<(token: string | null) => void> = [];

const notifyQueue = (token: string | null) => {
  queue.forEach(cb => cb(token));
  queue = [];
};

axiosClient.interceptors.response.use(
  (res) => {
    if (res.data && Object.prototype.hasOwnProperty.call(res.data, "success")) {
      if (res.data.data !== undefined && res.data.data !== null) {
        res.data = res.data.data;
      } else if (res.data.data === null && typeof res.data.message === "string" && res.data.message.trim()) {
        res.data = res.data.message;
      }
    }
    return res;
  },
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean });
    const status = error.response?.status;

    if (error.response && error.response.data) {
      const apiResponse = error.response.data as any;
      if (apiResponse && typeof apiResponse === "object" && Object.prototype.hasOwnProperty.call(apiResponse, "success") && !apiResponse.success) {
        let detailedError = apiResponse.message;

        if (apiResponse.errors) {
          if (typeof apiResponse.errors === "string" && apiResponse.errors.trim()) {
            detailedError = apiResponse.errors;
          } else if (Array.isArray(apiResponse.errors) && apiResponse.errors.length > 0) {
            const first = apiResponse.errors[0];
            if (typeof first === "string") {
              detailedError = first;
            } else if (first && typeof first === "object") {
              detailedError = first.description || first.message || detailedError;
            }
          } else if (apiResponse.errors.message) {
            detailedError = apiResponse.errors.message;
          } else if (apiResponse.errors.error) {
            detailedError = apiResponse.errors.error;
          } else if (typeof apiResponse.errors === "object") {
            const firstKey = Object.keys(apiResponse.errors)[0];
            if (firstKey) {
              const firstErr = apiResponse.errors[firstKey];
              if (Array.isArray(firstErr) && typeof firstErr[0] === "string") {
                detailedError = firstErr[0];
              } else if (typeof firstErr === "string") {
                detailedError = firstErr;
              }
            }
          }
        }

        console.error("API Error:", detailedError);
        error.message = detailedError || error.message;
      } else if (apiResponse && typeof apiResponse === "object") {
        const rawMsg = apiResponse.error || apiResponse.message || apiResponse.title;
        if (typeof rawMsg === "string" && rawMsg.trim()) {
          error.message = rawMsg;
        }
      }
    }

    const reqUrl = (original?.url ?? "").toLowerCase();
    const isAuthRequest =
      reqUrl.includes("/api/v1/auth/login") || reqUrl.includes("/api/v1/auth/refresh");

    if (status === 401 && !original?._retry && !isAuthRequest) {
      if (isRefreshing) {
        // ĐANG refresh: chờ token mới rồi retry 1 lần
        return new Promise((resolve, reject) => {
          queue.push((newToken) => {
            if (newToken) {
              (original.headers ??= {} as any);
              (original.headers as any).Authorization = `Bearer ${newToken}`;
              resolve(axiosClient(original));
            } else {
              reject(error);
            }
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await refreshClient.post<any>(
          "/api/v1/Auth/refresh",
          {}
        );

        const newAccess = data.data ? data.data.access_token : data.access_token;
        if (!newAccess) throw new Error("No access token in refresh response");
        setAccessToken(newAccess);
        notifyQueue(newAccess);

        // replay request ban đầu
        (original.headers ??= {} as any);
        (original.headers as any).Authorization = `Bearer ${newAccess}`;
        return axiosClient(original);
      } catch (e) {
        console.error("Refresh Token FAILED:", e);
        setAccessToken(null);
        notifyQueue(null);
        if (typeof window !== "undefined" && window.location.pathname !== "/auth/login") {
          window.location.replace("/auth/login");
        }
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
