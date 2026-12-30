import { http } from "@/lib/http";
import type { PagedResponse } from "@/lib/types";

/* ── Hero Slides / Banners ───────────────────────────────── */
export interface HeroSlideAssetDetail {
  type: string;
  url: string;
}

export interface HeroSlideAssets {
  fullscreenDesktop?: HeroSlideAssetDetail | null;
  fullscreenMobile?: HeroSlideAssetDetail | null;
  bannerDesktop?: HeroSlideAssetDetail | null;
  bannerMobile?: HeroSlideAssetDetail | null;
}

export interface HeroSlideShowcase {
  templateKey: string;
  themeTone: "nori" | "crimson" | "botanical";
  imageMode?: "auto" | "split" | "bleed" | null;
  sourceType:
    | "default"
    | "promotion"
    | "collection"
    | "category"
    | "brand"
    | "manual"
    | "fresh_batch"
    | "fefo_clearance"
    | "best_selling";
  promotionId?: number | null;
  collectionId?: number | null;
  categoryId?: number | null;
  brandId?: number | null;
  pinnedProductIds: number[];
  quickBuyLimit: number;
  ctaText?: string | null;
  trayTitle?: string | null;
}

export interface HeroCampaignMetaDto {
  badgeText?: string | null;
  promoType?: number | null;
  promoValue?: number | null;
  buyQuantity?: number | null;
  getQuantity?: number | null;
  dailyStartTime?: string | null;
  dailyEndTime?: string | null;
  windowState: "always" | "active" | "upcoming" | "ended";
  resolvedActionUrl: string;
  sourceName?: string | null;
}

export interface HeroQuickProductDto {
  productId: number;
  name: string;
  slug: string;
  minPriceMinor: number;
  maxPriceMinor: number;
  thumbnailUrl?: string | null;
  skuCount: number;
  defaultSkuId?: number | null;
  defaultSkuCode?: string | null;
  defaultSkuAvailable: number;
  effectivePriceMinor?: number | null;
  autoBadgeText?: string | null;
}

export interface HeroShowcasePreviewResponse {
  campaignMeta: HeroCampaignMetaDto;
  quickProducts: HeroQuickProductDto[];
  totalMatchedProducts: number;
}

export interface HeroSlideDto {
  id: number;
  brandText: string;
  titleText: string;
  tagText?: string | null;
  priceText?: string | null;
  actionUrl: string;
  sortOrder: number;
  isActive: boolean;
  assets: HeroSlideAssets;
  showcase?: HeroSlideShowcase | null;
}

export interface UpsertHeroSlidePayload {
  brandText: string;
  titleText: string;
  tagText?: string | null;
  priceText?: string | null;
  actionUrl: string;
  sortOrder: number;
  assets: HeroSlideAssets;
  showcase?: HeroSlideShowcase | null;
}

/* ── Promotions & Coupons ────────────────────────────────── */
export const PROMOTION_TYPE_LABELS: Record<number, string> = {
  0: "Phần trăm (%)",
  1: "Số tiền cố định (VNĐ)",
  2: "Mua X Tặng Y (Buy X Get Y)",
  3: "Combo / Bundle",
};

export const PROMOTION_SCOPE_LABELS: Record<number, string> = {
  0: "Toàn bộ đơn hàng",
  1: "Theo danh mục",
  2: "Theo sản phẩm",
  3: "Theo bộ sưu tập",
};

export interface CollectionOptionDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
}

export interface PromotionDto {
  promotionId: number;
  code: string | null;
  name: string;
  type: number;
  value: number;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  maxRedemptions: number | null;
  redemptionsCount: number;
  categoryIds: number[];
  productIds: number[];
  collectionIds?: number[];
  scope?: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  buyQuantity?: number | null;
  getQuantity?: number | null;
  dailyStartTime?: string | null;
  dailyEndTime?: string | null;
}

export interface PromotionUpsertPayload {
  code?: string | null;
  name: string;
  type: number;
  value: number;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive: boolean;
  scope: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  maxRedemptions?: number | null;
  categoryIds?: number[];
  productIds?: number[];
  collectionIds?: number[];
  buyQuantity?: number | null;
  getQuantity?: number | null;
  dailyStartTime?: string | null;
  dailyEndTime?: string | null;
}

export interface CouponDto {
  couponId: number;
  code: string;
  promotionId: number;
  isRedeemed: boolean;
  redeemedBy: string | null;
  redeemedAt: string | null;
  ownerId: string | null;
}

/* ── Product Reviews (Admin) ─────────────────────────────── */
export interface AdminReviewDto {
  reviewId: number;
  productId: number;
  productName: string;
  userId: string;
  reviewerName: string;
  rating: number;
  title: string | null;
  content: string | null;
  isApproved: boolean;
  createdAt: string;
  replyMessage: string | null;
  repliedByName: string | null;
  repliedAt: string | null;
}

export const marketingApi = {
  /* Promotions */
  listPromotions: async (params?: {
    page?: number;
    size?: number;
    search?: string;
    code?: string;
    name?: string;
    type?: number;
    isActive?: boolean;
    scope?: number;
    startsFrom?: string;
    startsTo?: string;
    endsFrom?: string;
    endsTo?: string;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<PromotionDto>> => {
    const res = await http.get<PagedResponse<PromotionDto>>("/api/v1/promotions", {
      params,
    });
    return res.data;
  },

  getPromotion: async (id: number): Promise<PromotionDto> => {
    const res = await http.get<PromotionDto>(`/api/v1/promotions/${id}`);
    return res.data;
  },

  createPromotion: async (payload: PromotionUpsertPayload): Promise<number> => {
    const res = await http.post<number | { promotionId: number }>("/api/v1/promotions", payload);
    return typeof res.data === "number" ? res.data : res.data.promotionId;
  },

  updatePromotion: async (
    id: number,
    payload: PromotionUpsertPayload,
  ): Promise<void> => {
    await http.put(`/api/v1/promotions/${id}`, payload);
  },

  deletePromotion: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/promotions/${id}`);
  },

  listCollections: async (params?: {
    page?: number;
    size?: number;
    keyword?: string;
  }): Promise<PagedResponse<CollectionOptionDto>> => {
    const res = await http.get<PagedResponse<CollectionOptionDto>>(
      "/api/v1/collections",
      { params: { page: params?.page ?? 1, size: params?.size ?? 100, keyword: params?.keyword } },
    );
    return res.data;
  },

  /* Coupons */
  listCoupons: async (
    promotionId: number,
    pageNumber = 1,
    pageSize = 20,
  ): Promise<PagedResponse<CouponDto>> => {
    const res = await http.get<PagedResponse<CouponDto>>(
      `/api/v1/promotions/${promotionId}/coupons`,
      { params: { pageNumber, pageSize } },
    );
    return res.data;
  },

  generateCoupons: async (promotionId: number, count: number): Promise<string[]> => {
    const res = await http.post<string[]>(
      `/api/v1/promotions/${promotionId}/coupons/generate`,
      null,
      { params: { count } },
    );
    return res.data;
  },

  /* Reviews */
  listReviews: async (params?: {
    productId?: number;
    rating?: number;
    ratings?: string;
    isApproved?: boolean;
    title?: string;
    content?: string;
    keyword?: string;
    createdFrom?: string;
    createdTo?: string;
    sortBy?: string;
    sortDir?: string;
    page?: number;
    size?: number;
  }): Promise<PagedResponse<AdminReviewDto>> => {
    const res = await http.get<PagedResponse<AdminReviewDto>>("/api/v1/admin/reviews", {
      params,
    });
    return res.data;
  },

  setReviewApproval: async (id: number, isApproved: boolean): Promise<void> => {
    await http.patch(`/api/v1/admin/reviews/${id}/approve`, { isApproved });
  },

  replyReview: async (id: number, message: string): Promise<void> => {
    await http.post(`/api/v1/admin/reviews/${id}/reply`, { message });
  },

  deleteReview: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/admin/reviews/${id}`);
  },

  /* Hero Slides / Banners */
  listHeroSlides: async (params?: {
    isActive?: boolean;
    keyword?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedResponse<HeroSlideDto>> => {
    const res = await http.get<PagedResponse<HeroSlideDto>>("/api/v1/hero-slides", {
      params,
    });
    return res.data;
  },

  createHeroSlide: async (payload: UpsertHeroSlidePayload): Promise<{ id: number }> => {
    const res = await http.post<{ id: number }>("/api/v1/hero-slides", payload);
    return res.data;
  },

  updateHeroSlide: async (id: number, payload: UpsertHeroSlidePayload): Promise<void> => {
    await http.put(`/api/v1/hero-slides/${id}`, payload);
  },

  toggleHeroSlideStatus: async (id: number): Promise<void> => {
    await http.patch(`/api/v1/hero-slides/${id}/toggle-status`);
  },

  deleteHeroSlide: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/hero-slides/${id}`);
  },

  previewHeroShowcase: async (payload: {
    showcase: HeroSlideShowcase;
    actionUrl?: string;
  }): Promise<HeroShowcasePreviewResponse> => {
    const res = await http.post<HeroShowcasePreviewResponse>(
      "/api/v1/hero-slides/preview-showcase",
      payload,
    );
    return res.data;
  },
};

/* ── Automation Triggers ─────────────────────────────────── */
export interface AutomationTriggerDto {
  id: number;
  triggerName: string;
  eventType: string;
  channel: string;
  templateContent: string;
  couponCodeTemplate: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

export const automationApi = {
  list: async (): Promise<AutomationTriggerDto[]> => {
    const res = await http.get<AutomationTriggerDto[]>(
      "/api/v1/admin/automation/triggers",
    );
    return res.data;
  },

  create: async (payload: {
    triggerName: string;
    eventType: string;
    channel: string;
    templateContent: string;
    couponCodeTemplate?: string;
    isEnabled?: boolean;
  }): Promise<AutomationTriggerDto> => {
    const res = await http.post<AutomationTriggerDto>(
      "/api/v1/admin/automation/triggers",
      payload,
    );
    return res.data;
  },

  update: async (
    id: number,
    payload: {
      triggerName: string;
      channel: string;
      templateContent: string;
      couponCodeTemplate?: string;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/admin/automation/triggers/${id}`, payload);
  },

  toggle: async (id: number, isEnabled: boolean): Promise<void> => {
    await http.patch(`/api/v1/admin/automation/triggers/${id}/toggle`, {
      isEnabled,
    });
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/admin/automation/triggers/${id}`);
  },

  runNow: async (): Promise<string> => {
    const res = await http.post<string>("/api/v1/admin/automation/triggers/run-now");
    return res.data;
  },
};
