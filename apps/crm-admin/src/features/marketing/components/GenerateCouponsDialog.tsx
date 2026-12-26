import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilSimple, Plus, Ticket, Trash } from "@phosphor-icons/react";
import {
  marketingApi,
  PROMOTION_TYPE_LABELS,
  type PromotionDto,
} from "../api";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CardListSkeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/toast";

export interface GenerateCouponsDialogProps {
  promotion: PromotionDto | null;
  onClose: () => void;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (promotion: PromotionDto) => void;
}

export function GenerateCouponsDialog({
  promotion,
  onClose,
  canCreate,
  canEdit,
  canDelete,
  onEdit,
}: GenerateCouponsDialogProps) {
  const queryClient = useQueryClient();
  const [couponCount, setCouponCount] = React.useState("10");

  const couponsQuery = useQuery({
    queryKey: ["marketing", "coupons", promotion?.promotionId],
    queryFn: () => marketingApi.listCoupons(promotion!.promotionId, 1, 50),
    enabled: promotion !== null,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => marketingApi.deletePromotion(id),
    onSuccess: () => {
      toast.success("Đã xóa chương trình khuyến mãi");
      onClose();
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Xóa khuyến mãi thất bại",
      ),
  });

  const generateCouponsMutation = useMutation({
    mutationFn: () =>
      marketingApi.generateCoupons(
        promotion!.promotionId,
        Math.min(1000, Math.max(1, Number(couponCount) || 1)),
      ),
    onSuccess: (codes) => {
      toast.success(`Đã sinh ${codes.length} mã coupon mới`);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "coupons", promotion?.promotionId],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Sinh mã coupon thất bại",
      ),
  });

  return (
    <Drawer
      open={Boolean(promotion)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={promotion?.name ?? ""}
      subtitle={
        promotion?.code
          ? `Code: ${promotion.code}`
          : `ID #${promotion?.promotionId}`
      }
    >
      {promotion && (
        <div className="space-y-5 text-sm">
          <div className="flex items-center justify-between">
            <Badge dot variant={promotion.isActive ? "success" : "neutral"}>
              {promotion.isActive ? "Đang bật" : "Tạm tắt"}
            </Badge>
            <div className="flex items-center gap-2">
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const p = promotion;
                    onClose();
                    onEdit(p);
                  }}
                >
                  <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                  Chỉnh sửa
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(promotion.promotionId)}
                >
                  <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-subtle p-3.5">
            <div>
              <div className="text-xs text-foreground-subtle">Loại ưu đãi</div>
              <div className="mt-1 font-medium text-foreground">
                {PROMOTION_TYPE_LABELS[promotion.type] ??
                  `Loại ${promotion.type}`}
              </div>
            </div>
            <div>
              <div className="text-xs text-foreground-subtle">
                Giá trị &amp; Lượt dùng
              </div>
              <div className="mt-1 font-mono font-semibold text-foreground">
                {promotion.type === 0
                  ? `${promotion.value}%`
                  : formatCurrency(promotion.value)}{" "}
                · {promotion.redemptionsCount}/{promotion.maxRedemptions ?? "∞"}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground-subtle">
                <Ticket
                  className="h-4 w-4 text-primary-ink"
                  aria-hidden="true"
                />
                Danh sách Coupon ({couponsQuery.data?.total ?? 0})
              </div>
            </div>

            {canCreate && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  generateCouponsMutation.mutate();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  className="w-28 font-mono"
                  value={couponCount}
                  onChange={(e) => setCouponCount(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={generateCouponsMutation.isPending}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Sinh thêm coupon
                </Button>
              </form>
            )}

            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {couponsQuery.isLoading ? (
                <CardListSkeleton count={4} itemClassName="h-9" />
              ) : (couponsQuery.data?.items ?? []).length === 0 ? (
                <div className="rounded-xl bg-surface-subtle py-6 text-center text-xs text-foreground-subtle">
                  Chưa có mã coupon riêng cho chương trình này.
                </div>
              ) : (
                (couponsQuery.data?.items ?? []).map((c) => (
                  <div
                    key={c.couponId}
                    className="flex items-center justify-between rounded-xl bg-surface-subtle px-3.5 py-2 text-xs"
                  >
                    <span className="font-mono font-semibold text-primary-ink">
                      {c.code}
                    </span>
                    <Badge variant={c.isRedeemed ? "neutral" : "success"}>
                      {c.isRedeemed ? "Đã sử dụng" : "Chưa dùng"}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
