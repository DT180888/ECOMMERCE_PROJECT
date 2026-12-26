import type { CatalogQueryParams } from "./types";

export const CATALOG_SORT_OPTIONS = [
  { value: "created_desc", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp đến cao" },
  { value: "price_desc", label: "Giá: Cao đến thấp" },
  { value: "name_asc", label: "Tên: A đến Z" },
] as const;

export function parseAttrsParam(raw: string | null | undefined): Record<string, string[]> {
  if (!raw) return {};
  const map: Record<string, string[]> = {};
  for (const part of raw.split("|")) {
    const trimmedPart = part.trim();
    if (!trimmedPart) continue;
    const colonIdx = trimmedPart.indexOf(":");
    if (colonIdx <= 0) continue;
    const slug = trimmedPart.slice(0, colonIdx).trim();
    const values = trimmedPart
      .slice(colonIdx + 1)
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    if (slug && values.length > 0) {
      map[slug] = values;
    }
  }
  return map;
}

export function serializeAttrsParam(map: Record<string, string[]>): string | undefined {
  const parts = Object.entries(map)
    .filter(([, values]) => values.length > 0)
    .map(([slug, values]) => `${slug}:${values.join(",")}`);
  return parts.length > 0 ? parts.join("|") : undefined;
}

export function parseCatalogSearchParams(searchParams: URLSearchParams): CatalogQueryParams {
  const keyword = searchParams.get("keyword")?.trim() || undefined;
  const categorySlug = searchParams.get("categorySlug")?.trim() || undefined;
  const brandSlug = searchParams.get("brandSlug")?.trim() || undefined;
  const collectionSlug = searchParams.get("collectionSlug")?.trim() || undefined;

  const minRaw = searchParams.get("minPrice");
  const maxRaw = searchParams.get("maxPrice");
  const minPrice = minRaw && !Number.isNaN(Number(minRaw)) ? Number(minRaw) : undefined;
  const maxPrice = maxRaw && !Number.isNaN(Number(maxRaw)) ? Number(maxRaw) : undefined;

  const sortBy =
    searchParams.get("sortBy")?.trim() ||
    searchParams.get("sort")?.trim() ||
    undefined;

  const hasPromoRaw = searchParams.get("hasPromotion");
  const hasPromotion =
    hasPromoRaw === "true" ? true : hasPromoRaw === "false" ? false : undefined;

  const promoIdRaw = searchParams.get("promotionId");
  const promotionId =
    promoIdRaw && !Number.isNaN(Number(promoIdRaw)) ? Number(promoIdRaw) : undefined;

  const attrs = searchParams.get("attrs")?.trim() || undefined;

  return {
    keyword,
    categorySlug,
    brandSlug,
    collectionSlug,
    minPrice,
    maxPrice,
    sortBy,
    hasPromotion,
    promotionId,
    attrs,
  };
}

export function buildCatalogSearchParams(params: CatalogQueryParams): URLSearchParams {
  const next = new URLSearchParams();
  if (params.keyword) next.set("keyword", params.keyword);
  if (params.categorySlug) next.set("categorySlug", params.categorySlug);
  if (params.brandSlug) next.set("brandSlug", params.brandSlug);
  if (params.collectionSlug) next.set("collectionSlug", params.collectionSlug);
  if (params.minPrice !== undefined) next.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) next.set("maxPrice", String(params.maxPrice));
  if (params.sortBy) next.set("sortBy", params.sortBy);
  if (params.hasPromotion !== undefined) {
    next.set("hasPromotion", String(params.hasPromotion));
  }
  if (params.promotionId !== undefined) {
    next.set("promotionId", String(params.promotionId));
  }
  if (params.attrs) next.set("attrs", params.attrs);
  return next;
}
