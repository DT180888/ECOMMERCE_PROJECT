import { serverFetch } from "@/lib/server-api";
import type { PromotionDto } from "@/features/promotions/types";
import {
  buildCatalogSearchParams,
  parseProductIdFromSlugId,
  parseRawCatalogParams,
  type RawSearchParams,
} from "../filter-params";
import type {
  BrandDto,
  BreadcrumbItemDto,
  CategoryDetailDto,
  CategoryTreeNode,
  CollectionDto,
  FeaturedCategoryDto,
  FilterAttributeDto,
  HeroSlideDto,
  PagedResponse,
  ProductDetailDto,
  ProductFiltersResponse,
  ProductListItemDto,
  ProductReviewsResponse,
} from "../types";

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (
    value &&
    typeof value === "object" &&
    "items" in value &&
    Array.isArray((value as { items?: unknown }).items)
  ) {
    return (value as { items: T[] }).items;
  }
  return [];
}

export async function loadHomeStage() {
  const [heroSlides, featuredCategories, collections, activePromotions, newArrivals] =
    await Promise.all([
      serverFetch<HeroSlideDto[] | { items?: HeroSlideDto[] }>(
        "/api/v1/hero-slides?isActive=true&includeProducts=true",
        { revalidate: 15 },
      ),
      serverFetch<FeaturedCategoryDto[] | { items?: FeaturedCategoryDto[] }>(
        "/api/v1/categories/featured",
        { revalidate: 60 },
      ),
      serverFetch<CollectionDto[] | { items?: CollectionDto[] }>(
        "/api/v1/collections",
        { revalidate: 60 },
      ),
      serverFetch<PromotionDto[] | { items?: PromotionDto[] }>(
        "/api/v1/promotions/active",
        { revalidate: 30 },
      ),
      serverFetch<PagedResponse<ProductListItemDto>>(
        "/api/v1/products?page=1&size=12&sortBy=created_desc",
        { revalidate: 60 },
      ),
    ]);

  return {
    heroSlides: asArray<HeroSlideDto>(heroSlides).filter((s) => s.isActive),
    featuredCategories: asArray<FeaturedCategoryDto>(featuredCategories),
    collections: asArray<CollectionDto>(collections).filter((c) => c.isActive),
    activePromotions: asArray<PromotionDto>(activePromotions),
    products: asArray<ProductListItemDto>(newArrivals?.items ?? newArrivals),
    totalProducts: newArrivals?.total ?? 0,
  };
}

export async function loadCatalogStage(rawSearchParams: RawSearchParams) {
  const params = parseRawCatalogParams(rawSearchParams);
  const qs = buildCatalogSearchParams(params);
  qs.set("page", String(params.page ?? 1));
  qs.set("size", "24");
  if (params.sortBy) {
    qs.set("sortBy", params.sortBy);
  }
  if (params.feed) {
    qs.set("feed", params.feed);
  }

  const [productsPage, categoryTree, brands, filters, categoryDetail, collectionDetail] =
    await Promise.all([
      serverFetch<PagedResponse<ProductListItemDto>>(
        `/api/v1/products?${qs.toString()}`,
        { revalidate: false },
      ),
      serverFetch<CategoryTreeNode[]>("/api/v1/categories/tree", {
        revalidate: 120,
      }),
      serverFetch<BrandDto[]>("/api/v1/brands", { revalidate: 120 }),
      serverFetch<ProductFiltersResponse>(
        params.categorySlug
          ? `/api/v1/products/filters?categorySlug=${encodeURIComponent(params.categorySlug)}`
          : "/api/v1/products/filters",
        { revalidate: 120 },
      ),
      params.categorySlug
        ? serverFetch<CategoryDetailDto>(
            `/api/v1/categories/slug/${encodeURIComponent(params.categorySlug)}`,
            { revalidate: 120 },
          )
        : Promise.resolve(null),
      params.collectionSlug
        ? serverFetch<CollectionDto>(
            `/api/v1/collections/${encodeURIComponent(params.collectionSlug)}`,
            { revalidate: 120 },
          )
        : Promise.resolve(null),
    ]);

  return {
    params,
    productsPage: productsPage ?? { items: [], page: 1, size: 24, total: 0 },
    categoryTree: asArray<CategoryTreeNode>(categoryTree),
    brands: asArray<BrandDto>(brands),
    filterAttributes: asArray<FilterAttributeDto>(filters?.attributes),
    categoryDetail,
    collectionDetail,
  };
}

export async function loadProductStage(slugId: string) {
  const productId = parseProductIdFromSlugId(slugId);
  if (!productId) {
    return null;
  }

  const product = await serverFetch<ProductDetailDto>(
    `/api/v1/products/${productId}`,
    { revalidate: 60 },
  );

  if (!product) {
    return null;
  }

  const primaryCategoryId = product.categoryIds[0] ?? null;

  const [breadcrumbRes, reviewsRes] = await Promise.all([
    primaryCategoryId
      ? serverFetch<{ items: BreadcrumbItemDto[] }>(
          `/api/v1/categories/${primaryCategoryId}/breadcrumb`,
          { revalidate: 120 },
        )
      : Promise.resolve(null),
    serverFetch<ProductReviewsResponse>(
      `/api/v1/products/${productId}/reviews?page=1&size=10`,
      { revalidate: 30 },
    ),
  ]);

  const breadcrumbs = breadcrumbRes?.items ?? [];
  const relatedSlug = breadcrumbs[breadcrumbs.length - 1]?.slug;

  const relatedPage = relatedSlug
    ? await serverFetch<PagedResponse<ProductListItemDto>>(
        `/api/v1/products?categorySlug=${encodeURIComponent(relatedSlug)}&size=5&sortBy=created_desc`,
        { revalidate: 60 },
      )
    : null;

  const relatedProducts = (relatedPage?.items ?? [])
    .filter((item) => item.productId !== product.productId)
    .slice(0, 4);

  return {
    product,
    breadcrumbs,
    reviews: reviewsRes ?? {
      averageRating: 0,
      totalReviews: 0,
      ratingCounts: {},
      items: [],
      page: 1,
      size: 10,
      totalFiltered: 0,
    },
    relatedProducts,
  };
}
