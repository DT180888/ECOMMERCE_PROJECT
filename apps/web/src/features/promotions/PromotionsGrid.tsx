"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ticket } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/components/ui/toast";
import { queryKeys } from "@/lib/queryKeys";
import { api, useSession } from "@/lib/session";
import { PromotionCard } from "./PromotionCard";
import type { CouponDto, PromotionDto } from "./types";

export function PromotionsGrid({
  initialPromotions,
}: {
  initialPromotions: PromotionDto[];
}) {
  const user = useSession((s) => s.user);
  const queryClient = useQueryClient();

  const vouchersQuery = useQuery({
    queryKey: queryKeys.account.vouchers,
    enabled: Boolean(user),
    queryFn: async () => {
      const data = await api.get<CouponDto[]>("/api/v1/me/vouchers");
      return data ?? [];
    },
  });

  const collectMutation = useMutation({
    mutationFn: async (promotionId: number) => {
      await api.post(`/api/v1/promotions/${promotionId}/collect`);
    },
    onSuccess: () => {
      toast.success("Đã lưu voucher vào ví tài khoản");
      void queryClient.invalidateQueries({ queryKey: queryKeys.account.vouchers });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể lưu voucher");
    },
  });

  const collectedIds = React.useMemo(() => {
    const ids = new Set<number>();
    for (const v of vouchersQuery.data ?? []) {
      ids.add(v.promotionId);
    }
    return ids;
  }, [vouchersQuery.data]);

  if (initialPromotions.length === 0) {
    return (
      <EmptyState
        icon={<Ticket size={22} />}
        title="Hiện chưa có chương trình ưu đãi nào"
        description="Vui lòng quay lại sau hoặc khám phá các sản phẩm mới nhất tại cửa hàng."
        action={
          <Button asChild variant="outline">
            <Link href="/catalog">Khám phá sản phẩm</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {initialPromotions.map((promo) => (
        <PromotionCard
          key={promo.promotionId}
          promotion={promo}
          isCollected={collectedIds.has(promo.promotionId)}
          isCollecting={
            collectMutation.isPending &&
            collectMutation.variables === promo.promotionId
          }
          onCollect={(id) => collectMutation.mutate(id)}
        />
      ))}
    </div>
  );
}
