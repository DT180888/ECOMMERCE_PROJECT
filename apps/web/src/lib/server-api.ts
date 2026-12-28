export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5152"
).replace(/\/+$/, "");

// Prefer IPv4 loopback on server-side Node fetch to avoid Windows ::1 -> 127.0.0.1 fallback delay
const SERVER_API_BASE_URL = (
  process.env.INTERNAL_API_BASE_URL || API_BASE_URL
).replace("://localhost:", "://127.0.0.1:");

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string | null;
}

/**
 * Server-side fetch wrapper for React Server Components (SSR/ISR).
 * Unwraps ECommerce_API's ApiResponse<T> envelope safely.
 */
export async function serverFetch<T>(
  path: string,
  init?: RequestInit & { revalidate?: number | false },
): Promise<T | null> {
  const { revalidate = 60, ...rest } = init ?? {};
  const url = path.startsWith("http") ? path : `${SERVER_API_BASE_URL}${path}`;

  try {
    const res = await fetch(url, {
      ...rest,
      next: revalidate === false ? undefined : { revalidate },
      headers: {
        "Content-Type": "application/json",
        ...rest.headers,
      },
    });

    if (!res.ok) return null;

    const json = (await res.json()) as ApiEnvelope<T> | T;
    if (json && typeof json === "object" && "success" in json) {
      if ((json as ApiEnvelope<T>).success === false) return null;
      return ((json as ApiEnvelope<T>).data ?? null) as T | null;
    }
    return json as T;
  } catch {
    return null;
  }
}
