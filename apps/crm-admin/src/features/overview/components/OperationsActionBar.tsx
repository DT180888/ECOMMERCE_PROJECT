import { Link } from "react-router-dom";
import {
  ChatCircleText,
  Lifebuoy,
  Package,
  ShoppingCart,
  UsersThree,
  Warning,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { cn } from "@/lib/cn";
import { formatCurrency, formatNumber } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminKpisDto } from "../api";

export interface OperationsActionBarProps {
  kpis?: AdminKpisDto;
  lowStockCount: number;
  isLoading: boolean;
}

type ActionTone = "danger" | "warning" | "info" | "primary";

const ACTIVE_ICON_STYLES: Record<ActionTone, string> = {
  danger: "bg-danger-bg text-danger",
  warning: "bg-warning-bg text-warning",
  info: "bg-info-bg text-info",
  primary: "bg-primary-soft text-primary-ink",
};

const ACTIVE_VALUE_STYLES: Record<ActionTone, string> = {
  danger: "text-danger",
  warning: "text-warning",
  info: "text-info",
  primary: "text-primary-ink",
};

export function OperationsActionBar({
  kpis,
  lowStockCount,
  isLoading,
}: OperationsActionBarProps) {
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const items = [
    {
      key: "pending-orders",
      label: "Đơn cần xử lý",
      sub:
        (kpis?.pendingPaymentsCount ?? 0) > 0
          ? `${kpis?.pendingPaymentsCount} chờ thanh toán`
          : "Chờ xác nhận / đóng gói",
      count: kpis?.pendingOrdersCount ?? 0,
      to: "/orders/list",
      icon: Package,
      tone: "warning" as ActionTone,
      visible: hasPermission(PERMISSIONS.Orders.View),
    },
    {
      key: "open-tickets",
      label: "Ticket & RMA mở",
      sub:
        (kpis?.pendingRmaCount ?? 0) > 0
          ? `${kpis?.pendingRmaCount} yêu cầu đổi trả`
          : "Hỗ trợ khách hàng",
      count: (kpis?.openTicketsCount ?? 0) + (kpis?.pendingRmaCount ?? 0),
      to: "/orders/tickets",
      icon: Lifebuoy,
      tone: "danger" as ActionTone,
      visible: hasPermission(PERMISSIONS.Crm.ViewTickets),
    },
    {
      key: "pending-reviews",
      label: "Đánh giá chờ duyệt",
      sub: "Kiểm duyệt bình luận",
      count: kpis?.pendingReviewsCount ?? 0,
      to: "/marketing/reviews",
      icon: ChatCircleText,
      tone: "info" as ActionTone,
      visible: hasPermission(PERMISSIONS.Crm.ModerateReviews),
    },
    {
      key: "abandoned-carts",
      label: "Giỏ hàng bỏ quên",
      sub:
        (kpis?.abandonedCartsValueMinor ?? 0) > 0
          ? `~${formatCurrency(kpis?.abandonedCartsValueMinor ?? 0)} có nguy cơ`
          : "Quá 2h chưa thanh toán",
      count: kpis?.abandonedCartsCount ?? 0,
      to: "/orders/abandoned-carts",
      icon: ShoppingCart,
      tone: "warning" as ActionTone,
      visible: hasPermission(PERMISSIONS.Crm.ViewAbandonedCarts),
    },
    {
      key: "low-stock",
      label: "SKU sắp hết kho",
      sub: "Cần nhập bổ sung",
      count: lowStockCount,
      to: "/catalog/skus",
      icon: Warning,
      tone: "danger" as ActionTone,
      visible: hasPermission(PERMISSIONS.Products.View),
    },
    {
      key: "at-risk",
      label: "Khách có nguy cơ",
      sub: "Nhóm RFM At Risk",
      count: kpis?.atRiskCustomersCount ?? 0,
      to: "/customers/rfm",
      icon: UsersThree,
      tone: "primary" as ActionTone,
      visible: hasPermission(PERMISSIONS.Crm.ManageSegments),
    },
  ].filter((item) => item.visible);

  if (items.length === 0) return null;

  const activeItems = isLoading ? items : items.filter((item) => item.count > 0);
  const idleItems = isLoading ? [] : items.filter((item) => item.count === 0);

  return (
    <div className="space-y-2.5">
      <div className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
        Hàng đợi cần xử lý ngay
      </div>

      {activeItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {activeItems.map((item) => {
            const Icon = item.icon;
            const active = !isLoading && item.count > 0;
            return (
              <Link
                key={item.key}
                to={item.to}
                className="group flex flex-col justify-between rounded-xl bg-surface p-3.5 shadow-card transition-colors hover:bg-surface-hover/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-foreground-muted group-hover:text-foreground">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                      active
                        ? ACTIVE_ICON_STYLES[item.tone]
                        : "bg-surface-subtle text-foreground-subtle",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-2.5">
                  {isLoading ? (
                    <Skeleton className="h-7 w-12" />
                  ) : (
                    <span
                      className={cn(
                        "font-mono text-2xl font-bold leading-none tabular-nums",
                        active
                          ? ACTIVE_VALUE_STYLES[item.tone]
                          : "text-foreground-muted",
                      )}
                    >
                      {formatNumber(item.count)}
                    </span>
                  )}
                </div>

                <div className="mt-2 truncate text-[11px] text-foreground-subtle">
                  {item.sub}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl bg-surface px-4 py-3 text-xs text-foreground-muted shadow-card">
          Tất cả hàng đợi vận hành đều trống (0 việc tồn đọng).
        </div>
      )}

      {idleItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-foreground-subtle">
          <span>Đã xử lý xong (0):</span>
          {idleItems.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="rounded-md bg-surface px-2 py-0.5 transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
