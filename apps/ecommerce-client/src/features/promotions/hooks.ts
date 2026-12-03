import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { useAuthStore } from "@/features/auth/store";
import { promotionsApi } from "./api";

export function useActivePromotions() {
  return useQuery({
    queryKey: queryKeys.promotions.active,
    queryFn: promotionsApi.getActivePromotions,
    staleTime: 2 * 60 * 1000,
  });
}

export function useMyVouchers() {
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);

  return useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: promotionsApi.getMyVouchers,
    enabled: initialized && Boolean(user),
  });
}

export function useCollectPromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promotionId: number) =>
      promotionsApi.collectPromotion(promotionId),
    onSuccess: async (data) => {
      toast.success(data?.message || "Đã lưu mã ưu đãi vào ví của bạn.");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.promotions.myVouchers,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.promotions.active,
        }),
      ]);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể lưu mã ưu đãi."
      );
    },
  });
}
