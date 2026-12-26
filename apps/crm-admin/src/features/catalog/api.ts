import { http } from "@/lib/http";
import type { PagedResponse } from "@/lib/types";
export type { PagedResponse };

/* ── Categories ──────────────────────────────────────────── */
export interface CategoryDto {
  categoryId: number;
  name: string;
  slug: string;
  parentId: number | null;
  createdAt: string;
  isFeatured: boolean;
  imageUrl: string | null;
  productCount: number;
  childCount: number;
}

export interface CategoryTreeNodeDto {
  categoryId: number;
  name: string;
  slug: string;
  parentId: number | null;
  isFeatured: boolean;
  imageUrl: string | null;
  createdAt: string;
  productCount: number;
  children: CategoryTreeNodeDto[];
}

/* ── Brands ──────────────────────────────────────────────── */
export interface BrandDto {
  brandId: number;
  name: string;
  slug: string;
  createdAt: string;
}

/* ── Attributes ──────────────────────────────────────────── */
export const ATTRIBUTE_DATA_TYPES: Array<{ value: number; label: string }> = [
  { value: 0, label: "Văn bản (Text)" },
  { value: 1, label: "Số (Number)" },
  { value: 2, label: "Đúng/Sai (Bool)" },
  { value: 3, label: "Ngày (Date)" },
  { value: 4, label: "Chọn một (Select)" },
  { value: 5, label: "Chọn nhiều (Multiselect)" },
];

export interface AttributeDto {
  attributeId: number;
  name: string;
  slug: string;
  dataType: number;
  unit: string | null;
  isFilterable: boolean;
  isVariant: boolean;
  createdAt: string;
}

/* ── Products & SKUs ─────────────────────────────────────── */
export const PRODUCT_STATUS_META: Record<
  number,
  { label: string; tone: "neutral" | "success" | "warning" }
> = {
  0: { label: "Bản nháp", tone: "neutral" },
  1: { label: "Đang bán", tone: "success" },
  2: { label: "Tạm ẩn", tone: "warning" },
};

export interface ProductBriefRef {
  categoryId?: number;
  collectionId?: number;
  name: string;
  slug: string;
}

export interface ProductListItemDto {
  productId: number;
  name: string;
  slug: string;
  description: string | null;
  status: number;
  brandId: number | null;
  brandName: string | null;
  minPriceMinor: number;
  maxPriceMinor: number;
  thumbnailUrl: string | null;
  skuCount: number;
  categories?: Array<{ categoryId: number; name: string; slug: string }>;
}

export interface ProductSkuOptionDto {
  attributeId: number;
  attributeName: string;
  attributeSlug: string;
  value: string;
}

export interface ProductDetailDto {
  productId: number;
  name: string;
  slug: string;
  description: string | null;
  status: number;
  brandId: number | null;
  brandName: string | null;
  skus: Array<{
    skuId: number;
    skuCode: string;
    priceMinor: number;
    isActive: boolean;
    options: ProductSkuOptionDto[];
    quantityOnHand: number;
    quantityReserved: number;
    available: number;
  }>;
  images: Array<{
    imageId: number;
    url: string;
    isPrimary: boolean;
    sortOrder: number;
    skuCode: string | null;
  }>;
  categoryIds: number[];
  collectionIds: number[];
  attributes: Array<{
    attributeId: number;
    attributeName: string;
    valueText: string | null;
    valueNumber: number | null;
    valueBool: boolean | null;
  }>;
}

export interface AdminSkuDto {
  skuId: number;
  skuCode: string;
  priceMinor: number;
  isActive: boolean;
  productId: number;
  productName: string;
  quantityOnHand: number;
  quantityReserved: number;
  available: number;
  imageUrl: string | null;
  options: ProductSkuOptionDto[];
  brandId: number | null;
  brandName: string | null;
  categories?: Array<{ categoryId: number; name: string; slug: string }>;
}


export interface UploadedImageDto {
  url: string;
  path: string;
  contentType: string;
  sizeBytes: number;
}

export const catalogApi = {
  /* Categories */
  listCategories: async (params?: {
    keyword?: string;
    name?: string;
    slug?: string;
    parentId?: number;
    isFeatured?: boolean;
    createdFrom?: string;
    createdTo?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<CategoryDto>> => {
    const res = await http.get<PagedResponse<CategoryDto>>("/api/v1/categories", {
      params,
    });
    return res.data;
  },

  getCategoryTree: async (): Promise<CategoryTreeNodeDto[]> => {
    const res = await http.get<CategoryTreeNodeDto[]>("/api/v1/categories/tree");
    return res.data;
  },

  createCategory: async (payload: {
    name: string;
    slug: string;
    parentId?: number | null;
    isFeatured?: boolean;
    imageUrl?: string | null;
  }): Promise<number> => {
    const res = await http.post<number | { categoryId: number }>("/api/v1/categories", payload);
    return typeof res.data === "number" ? res.data : res.data.categoryId;
  },

  updateCategory: async (
    id: number,
    payload: {
      name: string;
      slug: string;
      parentId?: number | null;
      isFeatured: boolean;
      imageUrl?: string | null;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/categories/${id}`, payload);
  },

  moveCategory: async (id: number, newParentId: number | null): Promise<void> => {
    await http.post(`/api/v1/categories/${id}/move`, { newParentId });
  },

  toggleCategoryFeatured: async (id: number, isFeatured: boolean): Promise<void> => {
    await http.patch(`/api/v1/categories/${id}/featured`, { isFeatured });
  },

  deleteCategory: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/categories/${id}`);
  },

  /* Brands */
  listBrands: async (params?: {
    keyword?: string;
    name?: string;
    slug?: string;
    createdFrom?: string;
    createdTo?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<BrandDto>> => {
    const res = await http.get<PagedResponse<BrandDto>>("/api/v1/brands", { params });
    return res.data;
  },

  createBrand: async (payload: { name: string; slug: string }): Promise<number> => {
    const res = await http.post<number | { brandId: number }>("/api/v1/brands", payload);
    return typeof res.data === "number" ? res.data : res.data.brandId;
  },

  updateBrand: async (id: number, payload: { name: string; slug: string }): Promise<void> => {
    await http.put(`/api/v1/brands/${id}`, payload);
  },

  deleteBrand: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/brands/${id}`);
  },

  /* Attributes */
  listAttributes: async (params?: {
    keyword?: string;
    name?: string;
    slug?: string;
    dataType?: number;
    unit?: string;
    isVariant?: boolean;
    isFilterable?: boolean;
    createdFrom?: string;
    createdTo?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<AttributeDto>> => {
    const res = await http.get<PagedResponse<AttributeDto>>("/api/v1/attributes", {
      params,
    });
    return res.data;
  },

  createAttribute: async (payload: {
    name: string;
    slug: string;
    dataType: number;
    unit?: string | null;
    isFilterable: boolean;
    isVariant: boolean;
  }): Promise<number> => {
    const res = await http.post<number | { attributeId: number }>("/api/v1/attributes", payload);
    return typeof res.data === "number" ? res.data : res.data.attributeId;
  },

  updateAttribute: async (
    id: number,
    payload: {
      name: string;
      slug: string;
      dataType: number;
      unit?: string | null;
      isFilterable: boolean;
      isVariant: boolean;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/attributes/${id}`, payload);
  },

  deleteAttribute: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/attributes/${id}`);
  },

  /* Uploads */
  uploadTempImages: async (files: File[]): Promise<UploadedImageDto[]> => {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    const res = await http.post<UploadedImageDto[]>("/api/v1/uploads/tmp", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  /* Products */
  listProducts: async (params?: {
    keyword?: string;
    productId?: number;
    productIds?: string;
    name?: string;
    slug?: string;
    brandId?: number;
    brandIds?: string;
    categoryId?: number;
    categoryIds?: string;
    collectionId?: number;
    collectionIds?: string;
    collectionSlug?: string;
    promotionId?: number;
    hasPromotion?: boolean;
    status?: number;
    statuses?: string;
    minPrice?: number;
    maxPrice?: number;
    createdFrom?: string;
    createdTo?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<ProductListItemDto>> => {
    const res = await http.get<PagedResponse<ProductListItemDto>>("/api/v1/products", {
      params,
    });
    return res.data;
  },

  getProduct: async (id: number): Promise<ProductDetailDto> => {
    const res = await http.get<ProductDetailDto>(`/api/v1/products/${id}`);
    return res.data;
  },

  createProduct: async (payload: {
    name: string;
    slug: string;
    description?: string | null;
    status: number;
    brandId?: number | null;
    skus: Array<{
      skuCode: string;
      priceMinor: number;
      isActive: boolean;
      options: Array<{ attributeId: number; value: string }>;
    }>;
    images: Array<{
      url: string;
      isPrimary?: boolean;
      sortOrder?: number;
      skuCode?: string | null;
    }>;
    categoryIds: number[];
    collectionIds?: number[];
    attributes: Array<{
      attributeId: number;
      valueText?: string | null;
      valueNumber?: number | null;
      valueBool?: boolean | null;
    }>;
  }): Promise<number> => {
    const res = await http.post<number | { productId: number }>("/api/v1/products", payload);
    return typeof res.data === "number" ? res.data : res.data.productId;
  },

  updateProduct: async (
    id: number,
    payload: {
      name: string;
      slug: string;
      description?: string | null;
      status: number;
      brandId?: number | null;
      categoryIds: number[];
      collectionIds?: number[];
      attributes?: Array<{
        attributeId: number;
        valueText?: string | null;
        valueNumber?: number | null;
        valueBool?: boolean | null;
      }>;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/products/${id}`, payload);
  },

  upsertProductImages: async (
    id: number,
    images: Array<{
      url: string;
      isPrimary: boolean;
      sortOrder: number;
      skuCode?: string | null;
    }>,
  ): Promise<void> => {
    await http.put(`/api/v1/products/${id}/images`, { images });
  },

  deleteProduct: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/products/${id}`);
  },

  /* SKUs */
  listSkus: async (params?: {
    skuId?: number;
    skuCode?: string;
    productName?: string;
    productId?: number;
    brandId?: number;
    brandIds?: string;
    categoryId?: number;
    categoryIds?: string;
    collectionId?: number;
    collectionIds?: string;
    promotionId?: number;
    hasPromotion?: boolean;
    isActive?: boolean;
    minPrice?: number;
    maxPrice?: number;
    minStock?: number;
    maxStock?: number;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<AdminSkuDto>> => {
    const res = await http.get<PagedResponse<AdminSkuDto>>("/api/v1/admin/skus", {
      params,
    });
    return res.data;
  },

  createSku: async (
    productId: number,
    payload: {
      skuCode: string;
      priceMinor: number;
      isActive: boolean;
      options: Array<{ attributeId: number; value: string }>;
    },
  ): Promise<number> => {
    const res = await http.post<number | { skuId: number }>(
      `/api/v1/products/${productId}/skus`,
      payload,
    );
    return typeof res.data === "number" ? res.data : res.data.skuId;
  },

  updateSku: async (
    productId: number,
    skuId: number,
    payload: {
      skuCode: string;
      priceMinor: number;
      isActive: boolean;
      options: Array<{ attributeId: number; value: string }>;
      quantityOnHand: number;
      reorderPoint: number;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/products/${productId}/skus/${skuId}`, payload);
  },

  deleteSku: async (productId: number, skuId: number, hard = false): Promise<void> => {
    await http.delete(`/api/v1/products/${productId}/skus/${skuId}`, {
      params: { hard },
    });
  },

  bulkUpdatePrice: async (payload: {
    skuIds: number[];
    updateType: "Set" | "AdjustAmount" | "AdjustPercentage";
    value: number;
  }): Promise<void> => {
    await http.post("/api/v1/admin/skus/bulk-price", payload);
  },

  bulkUpdateStock: async (payload: {
    skuIds: number[];
    updateType: "Set" | "Adjust";
    quantity: number;
  }): Promise<void> => {
    await http.post("/api/v1/admin/skus/bulk-stock", payload);
  },

  bulkUpdateStatus: async (payload: {
    skuIds: number[];
    isActive: boolean;
  }): Promise<void> => {
    await http.post("/api/v1/admin/skus/bulk-status", payload);
  },
};


export interface InventoryDto {
  skuId: number;
  quantityOnHand: number;
  quantityReserved: number;
  reorderPoint: number;
  updatedAt: string;
}

export interface SkuBatchDto {
  batchId: number;
  skuId: number;
  batchCode: string;
  manufacturedAt: string | null;
  expiryDate: string;
  daysRemaining: number;
  quantityOnHand: number;
  costMinor: number;
  isExpired: boolean;
}

export const inventoryApi = {
  get: async (skuId: number): Promise<InventoryDto> => {
    const res = await http.get<InventoryDto>(`/api/v1/admin/inventory/${skuId}`);
    return res.data;
  },

  update: async (
    skuId: number,
    payload: {
      quantityOnHand: number;
      quantityReserved: number;
      reorderPoint: number;
    },
  ): Promise<void> => {
    await http.patch(`/api/v1/admin/inventory/${skuId}`, payload);
  },

  getSkuBatches: async (skuId: number): Promise<SkuBatchDto[]> => {
    const res = await http.get<SkuBatchDto[]>(
      `/api/v1/admin/inventory/skus/${skuId}/batches`,
    );
    return res.data ?? [];
  },

  createBatch: async (payload: {
    skuId: number;
    batchCode: string;
    expiryDate: string;
    quantity: number;
    costMinor?: number;
  }): Promise<{ batchId: number; skuId: number; totalQuantityOnHand: number }> => {
    const res = await http.post<{
      batchId: number;
      skuId: number;
      totalQuantityOnHand: number;
    }>("/api/v1/admin/inventory/batches", payload);
    return res.data;
  },
};

export interface CollectionDto {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
}

export const collectionsApi = {
  list: async (params?: {
    keyword?: string;
    name?: string;
    slug?: string;
    isActive?: boolean;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<CollectionDto>> => {
    const res = await http.get<PagedResponse<CollectionDto>>(
      "/api/v1/collections",
      { params },
    );
    return res.data;
  },

  create: async (payload: {
    name: string;
    slug: string;
    description?: string | null;
    coverImageUrl?: string | null;
    isActive: boolean;
  }): Promise<number> => {
    const res = await http.post<number | { id: number }>(
      "/api/v1/collections",
      payload,
    );
    return typeof res.data === "number" ? res.data : res.data.id;
  },

  update: async (
    id: number,
    payload: {
      name: string;
      slug: string;
      description?: string | null;
      coverImageUrl?: string | null;
      isActive: boolean;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/collections/${id}`, payload);
  },

  toggleStatus: async (id: number): Promise<void> => {
    await http.patch(`/api/v1/collections/${id}/toggle-status`);
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/collections/${id}`);
  },

  updateProducts: async (id: number, productIds: number[]): Promise<void> => {
    await http.put(`/api/v1/collections/${id}/products`, productIds);
  },
};