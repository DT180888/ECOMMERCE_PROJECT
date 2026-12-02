import { http } from "@/lib/http";
import type { PagedResponse } from "@/services/catalogApi";

/* ── Promotions & Coupons ────────────────────────────────── */
export const PROMOTION_TYPE_LABELS: Record<number, string> = {
  0: "Phần trăm (%)",
  1: "Số tiền cố định (VNĐ)",
};

export const PROMOTION_SCOPE_LABELS: Record<number, string> = {
  0: "Toàn bộ đơn hàng",
  1: "Theo danh mục",
  2: "Theo sản phẩm",
};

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
  scope?: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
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
};
