import { http } from "@/lib/http";
import type {
  CreateReviewPayload,
  ProductDetailDto,
  ProductReviewsResponse,
} from "./types";

export const productApi = {
  getProductById: async (productId: number): Promise<ProductDetailDto> => {
    const res = await http.get<ProductDetailDto>(`/api/v1/products/${productId}`);
    return res.data;
  },

  getReviews: async (
    productId: number,
    params: { page?: number; size?: number; rating?: number }
  ): Promise<ProductReviewsResponse> => {
    const res = await http.get<ProductReviewsResponse>(
      `/api/v1/catalog/products/${productId}/reviews`,
      { params }
    );
    return res.data;
  },

  createReview: async (
    productId: number,
    payload: CreateReviewPayload
  ): Promise<{ reviewId: number }> => {
    const res = await http.post<{ reviewId: number }>(
      `/api/v1/products/${productId}/reviews`,
      payload
    );
    return res.data;
  },
};
