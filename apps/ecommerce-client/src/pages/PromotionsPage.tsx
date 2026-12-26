import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Ticket } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { useAuthStore } from "@/features/auth/store";
import {
  PromotionCard,
  useActivePromotions,
  useMyVouchers,
} from "@/features/promotions";

export default function PromotionsPage() {
  const user = useAuthStore((s) => s.user);
  const promotionsQuery = useActivePromotions();
  const vouchersQuery = useMyVouchers();

  const collectedPromotionIds = useMemo(() => {
    const ids = new Set<number>();
    for (const v of vouchersQuery.data ?? []) {
      ids.add(v.promotionId);
    }
    return ids;
  }, [vouchersQuery.data]);

  const promotions = promotionsQuery.data ?? [];

  return (
    <div className="store-container flex flex-col gap-5 py-4 pb-12 md:gap-6 md:py-5 lg:py-6">
      <PageBreadcrumb items={[{ label: "Ưu đãi & Voucher" }]} />

      <div className="mobile-gutter flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ưu đãi &amp; Voucher
          </h1>
          <p className="mt-1.5 text-sm text-foreground-muted">
            Sưu tầm mã giảm giá trực tiếp vào ví tài khoản để áp dụng khi thanh
            toán.
          </p>
        </div>

        {user && (
          <Button asChild variant="outline" size="sm">
            <Link to="/account/vouchers">Xem ví voucher của tôi</Link>
          </Button>
        )}
      </div>

      {promotionsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 w-full rounded-none sm:rounded-lg" />
          ))}
        </div>
      ) : promotions.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-5 w-5" />}
          title="Hiện chưa có chương trình ưu đãi nào"
          description="Vui lòng quay lại sau hoặc khám phá các sản phẩm mới nhất tại cửa hàng."
          action={
            <Button asChild variant="outline">
              <Link to="/catalog">Khám phá sản phẩm</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {promotions.map((promo) => (
            <PromotionCard
              key={promo.promotionId}
              promotion={promo}
              isCollected={collectedPromotionIds.has(promo.promotionId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
