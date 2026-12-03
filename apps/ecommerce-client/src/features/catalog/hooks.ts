import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { catalogApi } from "./api";
import type { CatalogQueryParams } from "./types";

export function useHeroSlides() {
  return useQuery({
    queryKey: queryKeys.heroSlides.active,
    queryFn: catalogApi.getHeroSlides,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategoryTree() {
  return useQuery({
    queryKey: queryKeys.categories.tree,
    queryFn: catalogApi.getCategoryTree,
    staleTime: 10 * 60 * 1000,
  });
}

export function useFeaturedCategories() {
  return useQuery({
    queryKey: queryKeys.categories.featured,
    queryFn: catalogApi.getFeaturedCategories,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCategoryBreadcrumb(categoryId: number | null | undefined) {
  return useQuery({
    queryKey: queryKeys.categories.breadcrumb(categoryId ?? 0),
    queryFn: () => catalogApi.getCategoryBreadcrumb(categoryId!),
    enabled: typeof categoryId === "number" && categoryId > 0,
    staleTime: 10 * 60 * 1000,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: queryKeys.brands.all,
    queryFn: catalogApi.getBrands,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCategoryBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.categories.bySlug(slug ?? ""),
    queryFn: () => catalogApi.getCategoryBySlug(slug!),
    enabled: Boolean(slug),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCollectionBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.collections.bySlug(slug ?? ""),
    queryFn: () => catalogApi.getCollectionBySlug(slug!),
    enabled: Boolean(slug),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCollections() {
  return useQuery({
    queryKey: queryKeys.collections.all,
    queryFn: catalogApi.getCollections,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProductFilters() {
  return useQuery({
    queryKey: queryKeys.products.filters,
    queryFn: catalogApi.getProductFilters,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProductsList(
  params: CatalogQueryParams & { page?: number; size?: number },
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => catalogApi.getProducts(params),
    enabled,
  });
}

export function useInfiniteProducts(
  params: CatalogQueryParams,
  pageSize = 24
) {
  return useInfiniteQuery({
    queryKey: queryKeys.products.infinite({ ...params, pageSize }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      catalogApi.getProducts({
        ...params,
        page: pageParam,
        size: pageSize,
      }),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.size;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });
}
