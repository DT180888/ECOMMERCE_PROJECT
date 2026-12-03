import { API_BASE_URL } from "./http";

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" fill="none">
      <rect width="600" height="800" fill="#F4F4F5"/>
      <rect x="230" y="340" width="140" height="120" rx="8" stroke="#D4D4D8" stroke-width="2"/>
      <circle cx="270" cy="378" r="12" fill="#D4D4D8"/>
      <path d="M242 444L284 402L314 430L336 410L358 444" stroke="#A1A1AA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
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
