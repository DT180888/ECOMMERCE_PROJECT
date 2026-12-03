import { http } from "@/lib/http";
import type {
  BrandDto,
  BreadcrumbItemDto,
  CatalogQueryParams,
  CategoryDetailDto,
  CategoryTreeNode,
  CollectionDto,
  FeaturedCategoryDto,
  HeroSlideDto,
  PagedResponse,
  ProductFiltersResponse,
  ProductListItemDto,
} from "./types";

export const catalogApi = {
  getHeroSlides: async (): Promise<PagedResponse<HeroSlideDto>> => {
    const res = await http.get<PagedResponse<HeroSlideDto>>("/api/v1/hero-slides", {
      params: {
        isActive: true,
        page: 1,
        size: 10,
        sortBy: "sortorder",
        sortDir: "asc",
      },
    });
    return res.data;
  },

  getCategoryTree: async (): Promise<CategoryTreeNode[]> => {
    const res = await http.get<CategoryTreeNode[]>("/api/v1/categories/tree");
    return res.data;
  },

  getFeaturedCategories: async (): Promise<FeaturedCategoryDto[]> => {
    const res = await http.get<FeaturedCategoryDto[]>("/api/v1/categories/featured");
    return res.data;
  },

  getCategoryBySlug: async (slug: string): Promise<CategoryDetailDto> => {
    const res = await http.get<CategoryDetailDto>(
      `/api/v1/categories/slug/${encodeURIComponent(slug)}`
    );
    return res.data;
  },

  getCategoryBreadcrumb: async (
    categoryId: number
  ): Promise<{ items: BreadcrumbItemDto[] }> => {
    const res = await http.get<{ items: BreadcrumbItemDto[] }>(
      `/api/v1/categories/${categoryId}/breadcrumb`
    );
    return res.data;
  },

  getBrands: async (): Promise<PagedResponse<BrandDto>> => {
    const res = await http.get<PagedResponse<BrandDto>>("/api/v1/brands", {
      params: {
        page: 1,
        size: 100,
        sortBy: "name",
        sortDir: "asc",
      },
    });
    return res.data;
  },

  getCollections: async (): Promise<PagedResponse<CollectionDto>> => {
    const res = await http.get<PagedResponse<CollectionDto>>("/api/v1/collections", {
      params: {
        isActive: true,
        page: 1,
        size: 20,
      },
    });
    return res.data;
  },

  getCollectionBySlug: async (slug: string): Promise<CollectionDto> => {
    const res = await http.get<CollectionDto>(
      `/api/v1/collections/slug/${encodeURIComponent(slug)}`
    );
    return res.data;
  },

  getProductFilters: async (): Promise<ProductFiltersResponse> => {
    const res = await http.get<ProductFiltersResponse>("/api/v1/products/filters");
    return res.data;
  },

  getProducts: async (
    params: CatalogQueryParams & { page?: number; size?: number }
  ): Promise<PagedResponse<ProductListItemDto>> => {
    const res = await http.get<PagedResponse<ProductListItemDto>>("/api/v1/products", {
      params,
    });
    return res.data;
  },
};
