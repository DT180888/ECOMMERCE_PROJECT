import { API_BASE_URL } from "@/lib/server-api";

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none">
      <rect width="600" height="600" fill="#EEF1F5"/>
      <rect x="230" y="240" width="140" height="120" rx="10" stroke="#B4C2D6" stroke-width="2"/>
      <circle cx="270" cy="278" r="12" fill="#B4C2D6"/>
      <path d="M242 344L284 302L314 330L336 310L358 344" stroke="#626F86" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  );

export function buildImgSrc(url?: string | null): string {
  if (!url || !url.trim()) return FALLBACK_PRODUCT_IMAGE;
  const trimmed = url.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${normalized}`;
}
