import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { productApi } from "./api";
import type { CreateReviewPayload } from "./types";

export function useProductDetail(productId: number | null) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId ?? 0),
    queryFn: () => productApi.getProductById(productId!),
    enabled: typeof productId === "number" && productId > 0,
  });
}

export function useProductReviews(
  productId: number,
  params: { page: number; size: number; rating?: number }
) {
  return useQuery({
    queryKey: queryKeys.products.reviews(productId, params),
    queryFn: () => productApi.getReviews(productId, params),
    enabled: productId > 0,
  });
}

export function useCreateReview(productId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReviewPayload) =>
      productApi.createReview(productId, payload),
    onSuccess: async () => {
      toast.success(
        "Gửi đánh giá thành công. Đánh giá của bạn đang chờ kiểm duyệt."
      );
      await queryClient.invalidateQueries({
        queryKey: ["products", "reviews", productId],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể gửi đánh giá. Vui lòng thử lại."
      );
    },
  });
}
