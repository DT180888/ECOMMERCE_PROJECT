import { http } from "@/lib/http";
import type { CouponDto, PromotionDto } from "./types";

export const promotionsApi = {
  getActivePromotions: async (): Promise<PromotionDto[]> => {
    const res = await http.get<PromotionDto[]>("/api/v1/promotions/active");
    return res.data;
  },

  getPromotionById: async (id: number): Promise<PromotionDto> => {
    const res = await http.get<PromotionDto>(`/api/v1/promotions/${id}`);
    return res.data;
  },

  collectPromotion: async (
    promotionId: number
  ): Promise<{ message?: string }> => {
    const res = await http.post<{ message?: string }>(
      `/api/v1/promotions/${promotionId}/collect`
    );
    return res.data;
  },

  getMyVouchers: async (): Promise<CouponDto[]> => {
    const res = await http.get<CouponDto[]>("/api/v1/me/vouchers");
    return res.data;
  },
};
