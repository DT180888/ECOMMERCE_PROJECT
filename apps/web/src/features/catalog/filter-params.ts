import type { CatalogQueryParams } from "./types";

export const CATALOG_SORT_OPTIONS = [
  { value: "created_desc", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp đến cao" },
  { value: "price_desc", label: "Giá: Cao đến thấp" },
  { value: "name_asc", label: "Tên: A đến Z" },
] as const;

export function parseProductIdFromSlugId(slugId: string | undefined): number | null {
  if (!slugId) return null;
  const match = slugId.match(/^(?:.*-)?(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function buildProductHref(slug: string, productId: number): string {
  const cleanSlug = slug.trim().replace(/^-+|-+$/g, "");
  return cleanSlug ? `/product/${cleanSlug}-${productId}` : `/product/${productId}`;
}

export function parseAttrsParam(
  raw: string | null | undefined,
): Record<string, string[]> {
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

export function serializeAttrsParam(
  map: Record<string, string[]>,
): string | undefined {
  const parts = Object.entries(map)
    .filter(([, values]) => values.length > 0)
    .map(([slug, values]) => `${slug}:${values.join(",")}`);
  return parts.length > 0 ? parts.join("|") : undefined;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

function readOne(raw: RawSearchParams, key: string): string | undefined {
  const v = raw[key];
  if (Array.isArray(v)) return v[0]?.trim() || undefined;
  return v?.trim() || undefined;
}

export function parseRawCatalogParams(raw: RawSearchParams): CatalogQueryParams {
  const keyword = readOne(raw, "keyword");
  const categorySlug = readOne(raw, "categorySlug");
  const brandSlug = readOne(raw, "brandSlug");
  const collectionSlug = readOne(raw, "collectionSlug");

  const minRaw = readOne(raw, "minPrice");
  const maxRaw = readOne(raw, "maxPrice");
  const minPrice =
    minRaw && !Number.isNaN(Number(minRaw)) ? Number(minRaw) : undefined;
  const maxPrice =
    maxRaw && !Number.isNaN(Number(maxRaw)) ? Number(maxRaw) : undefined;

  const sortByRaw = readOne(raw, "sortBy") ?? readOne(raw, "sort");
  const sortBy =
    sortByRaw === "newest" ? "created_desc" : sortByRaw || "created_desc";

  const hasPromoRaw = readOne(raw, "hasPromotion");
  const hasPromotion =
    hasPromoRaw === "true" ? true : hasPromoRaw === "false" ? false : undefined;

  const promoIdRaw = readOne(raw, "promotionId");
  const promotionId =
    promoIdRaw && !Number.isNaN(Number(promoIdRaw))
      ? Number(promoIdRaw)
      : undefined;

  const feed = readOne(raw, "feed");
  const attrs = readOne(raw, "attrs");
  const pageRaw = readOne(raw, "page");
  const pageNum = pageRaw && !Number.isNaN(Number(pageRaw)) ? Number(pageRaw) : 1;
  const page = pageNum > 1 ? Math.floor(pageNum) : 1;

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
    feed,
    attrs,
    page,
  };
}

export function buildCatalogSearchParams(
  params: CatalogQueryParams,
): URLSearchParams {
  const next = new URLSearchParams();
  if (params.keyword) next.set("keyword", params.keyword);
  if (params.categorySlug) next.set("categorySlug", params.categorySlug);
  if (params.brandSlug) next.set("brandSlug", params.brandSlug);
  if (params.collectionSlug) next.set("collectionSlug", params.collectionSlug);
  if (params.minPrice !== undefined)
    next.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined)
    next.set("maxPrice", String(params.maxPrice));
  if (params.sortBy && params.sortBy !== "created_desc")
    next.set("sortBy", params.sortBy);
  if (params.hasPromotion !== undefined) {
    next.set("hasPromotion", String(params.hasPromotion));
  }
  if (params.promotionId !== undefined) {
    next.set("promotionId", String(params.promotionId));
  }
  if (params.feed) next.set("feed", params.feed);
  if (params.attrs) next.set("attrs", params.attrs);
  if (params.page && params.page > 1) next.set("page", String(params.page));
  return next;
}

export function buildCatalogHref(
  params: CatalogQueryParams,
  patch: Partial<CatalogQueryParams> = {},
): string {
  const merged: CatalogQueryParams = { ...params, ...patch };
  const qs = buildCatalogSearchParams(merged).toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}
