import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Medal,
  Package,
  Ticket,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/features/auth/store";
import {
  accountApi,
  StatusBadge,
} from "@/features/account";
import {
  formatDate,
  formatNumber,
  formatVND,
  getOrderStatusMeta,
} from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { queryKeys } from "@/lib/queryKeys";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    queryFn: accountApi.getLoyalty,
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ page: 1, size: 5 }),
    queryFn: () => accountApi.getOrders({ page: 1, size: 5 }),
  });

  const vouchersQuery = useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: accountApi.getVouchers,
  });

  const loyaltyProfile = loyaltyQuery.data?.profile;
  const recentOrders = ordersQuery.data?.items ?? [];
  const totalOrders = ordersQuery.data?.total ?? 0;
  const vouchersCount = vouchersQuery.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Xin chào, {user?.displayName || "bạn"}
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Theo dõi nhanh đơn hàng gần đây, hạng thành viên và ví voucher của bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/account/loyalty"
          className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
        >
          <div className="flex items-center justify-between text-foreground-muted">
            <span className="text-sm font-medium">Hạng & Điểm thưởng</span>
            <Medal className="h-5 w-5" aria-hidden="true" />
          </div>
          {loyaltyQuery.isLoading ? (
            <Skeleton className="mt-3 h-7 w-32" />
          ) : (
            <div className="mt-3">
              <p className="text-2xl font-semibold tracking-tight text-foreground price-text">
                {formatNumber(loyaltyProfile?.pointsBalance ?? 0)} điểm
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Hạng {loyaltyProfile?.currentTier ?? "Standard"} · Hệ số ×
                {loyaltyProfile?.tierMultiplier ?? 1}
              </p>
            </div>
          )}
        </Link>

        <Link
          to="/account/orders"
          className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
        >
          <div className="flex items-center justify-between text-foreground-muted">
            <span className="text-sm font-medium">Tổng đơn hàng</span>
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          {ordersQuery.isLoading ? (
            <Skeleton className="mt-3 h-7 w-20" />
          ) : (
            <div className="mt-3">
              <p className="text-2xl font-semibold tracking-tight text-foreground price-text">
                {formatNumber(totalOrders)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Xem lịch sử & theo dõi giao vận
              </p>
            </div>
          )}
        </Link>

        <Link
          to="/account/vouchers"
          className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
        >
          <div className="flex items-center justify-between text-foreground-muted">
            <span className="text-sm font-medium">Ví Voucher khả dụng</span>
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </div>
          {vouchersQuery.isLoading ? (
            <Skeleton className="mt-3 h-7 w-20" />
          ) : (
            <div className="mt-3">
              <p className="text-2xl font-semibold tracking-tight text-foreground price-text">
                {formatNumber(vouchersCount)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Mã ưu đãi dành riêng cho bạn
              </p>
            </div>
          )}
        </Link>
      </div>

      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Đơn hàng gần đây
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/account/orders">
              Xem tất cả
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-4">
          {ordersQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : recentOrders.length === 0 ? (
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="Bạn chưa có đơn hàng nào"
              description="Khám phá bộ sưu tập mới nhất và đặt đơn hàng đầu tiên ngay hôm nay."
              action={
                <Button asChild size="sm">
                  <Link to="/catalog">Mua sắm ngay</Link>
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {recentOrders.map((order) => (
                <Link
                  key={order.orderId}
                  to={`/account/orders/${order.orderId}`}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5 transition-colors hover:bg-surface-subtle/50 -mx-2 px-2 rounded-lg"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={buildImgSrc(order.firstItemImageUrl)}
                      alt={order.firstItemProductName || order.orderNumber}
                      className="h-12 w-12 shrink-0 rounded-lg border border-border bg-surface-subtle object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-medium text-foreground">
                          #{order.orderNumber}
                        </span>
                        <StatusBadge meta={getOrderStatusMeta(order.status)} />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-foreground-muted">
                        {order.firstItemProductName || "Đơn hàng"}
                        {order.itemCount > 1
                          ? ` và ${order.itemCount - 1} sản phẩm khác`
                          : ""}
                        {" · "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground price-text">
                      {formatVND(order.totalMinor)}
                    </p>
                    <span className="text-xs text-foreground-muted">
                      Chi tiết →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
