"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CaretRight,
  ChatCircleDots,
  CheckCircle,
  Clock,
  CreditCard,
  Crown,
  Heart,
  Package,
  SignOut,
  Ticket,
  Truck,
  User,
  WarningCircle,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDate, formatNumber, formatVND } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderStatusMeta } from "@/features/account/order-status";
import type {
  LoyaltyDashboardDto,
  OrderSummaryDto,
  UserProfileDto,
} from "@/features/account/types";

const ORDER_SHORTCUTS = [
  { label: "Chờ xác nhận", status: "Pending", icon: Clock },
  { label: "Chờ thanh toán", status: "AwaitingPayment", icon: CreditCard },
  { label: "Đang giao", status: "Shipped", icon: Truck },
  { label: "Hoàn thành", status: "Completed", icon: CheckCircle },
  { label: "Hủy / Trả", status: "Cancelled", icon: WarningCircle },
];

const HUB_LINKS = [
  { href: "/account/profile", label: "Hồ sơ & Sổ địa chỉ", icon: User },
  { href: "/account/orders", label: "Tất cả đơn hàng", icon: Package },
  { href: "/account/vouchers", label: "Kho Voucher", icon: Ticket },
  { href: "/account/loyalty", label: "Hạng thành viên & Điểm", icon: Crown },
  { href: "/account/tickets", label: "Hỗ trợ & Đổi trả (RMA)", icon: ChatCircleDots },
  { href: "/account/wishlist", label: "Sản phẩm yêu thích", icon: Heart },
];

export default function AccountHubPage() {
  const router = useRouter();
  const { user, logout } = useSession();

  const profileQuery = useQuery({
    queryKey: queryKeys.account.profile,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<{ data?: UserProfileDto } & UserProfileDto>(
        "/api/v1/me/profile",
      );
      return res?.data ?? res;
    },
  });

  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<
        { data?: LoyaltyDashboardDto } & LoyaltyDashboardDto
      >("/api/v1/me/loyalty");
      return res?.data ?? res;
    },
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ page: 1, size: 5 }),
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<{
        items?: OrderSummaryDto[];
        data?: OrderSummaryDto[] | { items?: OrderSummaryDto[] };
      }>("/api/v1/me/orders", { params: { page: 1, size: 5 } });
      const raw = res;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.items)) return raw.items;
      if (Array.isArray(raw?.data)) return raw.data;
      if (raw?.data && "items" in raw.data && Array.isArray(raw.data.items)) {
        return raw.data.items;
      }
      return [] as OrderSummaryDto[];
    },
  });

  const profile = profileQuery.data;
  const loyalty = loyaltyQuery.data;
  const recentOrders = ordersQuery.data ?? [];
  const points = loyalty?.availablePoints ?? loyalty?.pointsBalance ?? 0;
  const tierName = loyalty?.tierName ?? loyalty?.currentTier ?? "Thành viên";

  return (
    <div className="space-y-6">
      {/* Header / Loyalty Summary Strip */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg md:text-xl">
              Xin chào, {profile?.fullName || user?.displayName || user?.email}
            </h1>
            <p className="mt-0.5 text-xs text-fg-muted">
              {profile?.email || user?.email}
              {profile?.phone ? ` · ${profile.phone}` : ""}
            </p>
          </div>
          <Link
            href="/account/loyalty"
            className="inline-flex items-center gap-3 rounded-full bg-shell px-4 py-2 text-shell-fg text-sm hover:border-border-strong"
          >
            <Crown size={18} weight="fill" className="text-warning" />
            <div>
              <span className="font-bold text-fg">{tierName}</span>
              <span className="mx-2 text-border-strong">|</span>
              <span className="tabular-nums font-bold text-primary">
                {formatNumber(points)} điểm
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Shopee-style 5 Order Status Shortcuts */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-fg md:text-base">
            Đơn mua của tôi
          </h2>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Xem lịch sử
            <CaretRight size={13} weight="bold" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-1.5 text-center">
          {ORDER_SHORTCUTS.map((sc) => {
            const Icon = sc.icon;
            return (
              <Link
                key={sc.status}
                href={`/account/orders?status=${sc.status}`}
                className="flex flex-col items-center gap-1.5 rounded-md px-1 py-2 text-fg-muted transition-colors hover:bg-surface-subtle hover:text-primary"
              >
                <Icon size={22} />
                <span className="text-[11px] font-medium leading-tight">
                  {sc.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Mobile Full-Width Navigation Menu */}
      <section className="overflow-hidden rounded-2xl bg-surface md:hidden">
        <ul className="divide-y divide-border">
          {HUB_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between px-4 py-3.5 text-sm font-medium text-fg"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} className="text-primary" />
                    {item.label}
                  </span>
                  <CaretRight size={15} className="text-fg-subtle" />
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-sm font-semibold text-danger"
            >
              <SignOut size={18} />
              Đăng xuất
            </button>
          </li>
        </ul>
      </section>

      {/* Recent Orders Flat Table */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-fg md:text-base">
            Đơn hàng gần đây
          </h2>
          <Link
            href="/account/orders"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Tất cả đơn hàng
          </Link>
        </div>

        {ordersQuery.isLoading ? (
          <div className="mt-4 space-y-2.5">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="py-6 text-center text-sm text-fg-muted">
            Bạn chưa có đơn hàng nào gần đây.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm hover:bg-surface-subtle/60"
                >
                  <div>
                    <p className="tabular-nums font-bold text-fg">
                      #{order.orderCode ?? order.id}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const meta = getOrderStatusMeta(order.status);
                      return <Badge tone={meta.tone}>{meta.label}</Badge>;
                    })()}
                    <span className="tabular-nums font-bold text-fg">
                      {formatVND(order.totalMinor)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
