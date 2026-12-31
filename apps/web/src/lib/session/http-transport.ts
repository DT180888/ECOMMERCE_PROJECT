"use client";

import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL } from "@/lib/server-api";
import type { HttpTransport } from "./types";

const AUTH_EXPIRED_EVENT = "konbini:auth-expired";

function extractApiErrorMessage(payload: unknown, fallback: string): string {
  if (!payload) return fallback;
  if (typeof payload === "string" && payload.trim()) return payload.trim();

  if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const errors = obj.errors;

    if (Array.isArray(errors) && errors.length > 0) {
      const msgs = errors
        .map((entry) => {
          if (typeof entry === "string") return entry.trim();
          if (entry && typeof entry === "object") {
            const rec = entry as Record<string, unknown>;
            if (typeof rec.description === "string" && rec.description.trim()) {
              return rec.description.trim();
            }
            if (typeof rec.message === "string" && rec.message.trim()) {
              return rec.message.trim();
            }
          }
          return null;
        })
        .filter((x): x is string => Boolean(x));
      if (msgs.length > 0) return msgs.join(" ");
    } else if (errors && typeof errors === "object") {
      const rec = errors as Record<string, unknown>;
      if (typeof rec.message === "string" && rec.message.trim()) return rec.message.trim();
      if (typeof rec.error === "string" && rec.error.trim()) return rec.error.trim();
      const flat = Object.values(rec)
        .flatMap((v) => (Array.isArray(v) ? v : [v]))
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0);
      if (flat.length > 0) return flat.join(" ");
    } else if (typeof errors === "string" && errors.trim()) {
      return errors.trim();
    }

    if (typeof obj.message === "string" && obj.message.trim()) return obj.message.trim();
    if (typeof obj.error === "string" && obj.error.trim()) return obj.error.trim();
    if (typeof obj.detail === "string" && obj.detail.trim()) return obj.detail.trim();
  }

  return fallback;
}

export function createAxiosHttpTransport(): HttpTransport {
  let memoryToken: string | null = null;
  let isRefreshing = false;
  let subscribers: Array<(token: string | null) => void> = [];

  const notifySubscribers = (token: string | null) => {
    subscribers.forEach((cb) => cb(token));
    subscribers = [];
  };

  // Storefront client intentionally omits X-Client-App: crm so cookies stay isolated from CRM-Admin
  const client: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  const refreshClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    if (memoryToken) {
      config.headers.Authorization = `Bearer ${memoryToken}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      const payload = response.data as Record<string, unknown> | undefined;
      if (payload && typeof payload === "object" && "success" in payload) {
        if (payload.success === false) {
          return Promise.reject(
            new Error(extractApiErrorMessage(payload, "Yêu cầu không thành công.")),
          );
        }
        if ("data" in payload && payload.data !== undefined) {
          if (
            payload.data === null &&
            typeof payload.message === "string" &&
            payload.message.trim()
          ) {
            response.data = payload.message;
          } else {
            response.data = payload.data;
          }
        }
      }
      return response;
    },
    async (error: AxiosError) => {
      const original = error.config as
        | (InternalAxiosRequestConfig & { _retry?: boolean })
        | undefined;
      const status = error.response?.status;
      const reqUrl = original?.url ?? "";

      if (error.response?.data) {
        error.message = extractApiErrorMessage(error.response.data, error.message);
      }

      const skipRefresh =
        reqUrl.includes("/api/v1/auth/login") ||
        reqUrl.includes("/api/v1/auth/refresh") ||
        reqUrl.includes("/api/v1/auth/register") ||
        reqUrl.includes("/api/v1/auth/confirm-email");

      if (status === 401 && original && !original._retry && !skipRefresh) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            subscribers.push((token) => {
              if (!token) {
                reject(error);
                return;
              }
              original.headers.Authorization = `Bearer ${token}`;
              resolve(client(original));
            });
          });
        }

        original._retry = true;
        isRefreshing = true;

        try {
          const refreshRes = await refreshClient.post("/api/v1/auth/refresh");
          const envelope = refreshRes.data as {
            data?: { access_token?: string };
            access_token?: string;
          };
          const newToken = envelope?.data?.access_token ?? envelope?.access_token ?? null;

          if (!newToken) {
            throw new Error("Phiên đăng nhập đã hết hạn.");
          }

          memoryToken = newToken;
          notifySubscribers(newToken);
          original.headers.Authorization = `Bearer ${newToken}`;
          return client(original);
        } catch (refreshErr) {
          memoryToken = null;
          notifySubscribers(null);
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
          }
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    },
  );

  return {
    get: async <T>(url: string, config?: { params?: Record<string, unknown> }) => {
      const res = await client.get<T>(url, config);
      return res.data;
    },
    post: async <T>(
      url: string,
      data?: unknown,
      config?: { headers?: Record<string, string> },
    ) => {
      const res = await client.post<T>(url, data, config);
      return res.data;
    },
    put: async <T>(url: string, data?: unknown) => {
      const res = await client.put<T>(url, data);
      return res.data;
    },
    patch: async <T>(url: string, data?: unknown) => {
      const res = await client.patch<T>(url, data);
      return res.data;
    },
    delete: async <T>(url: string) => {
      const res = await client.delete<T>(url);
      return res.data;
    },
    setAccessToken: (token) => {
      memoryToken = token;
    },
    getAccessToken: () => memoryToken,
    onSessionExpired: (listener) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(AUTH_EXPIRED_EVENT, listener);
      return () => window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
    },
  };
}
