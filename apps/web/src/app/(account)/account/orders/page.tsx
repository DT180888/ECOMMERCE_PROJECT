"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CaretRight, Package } from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTime, formatVND } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getOrderStatusMeta } from "@/features/account/order-status";
import type { OrderSummaryDto } from "@/features/account/types";

const ORDER_TABS = [
  { value: "ALL", label: "Tất cả" },
  { value: "AwaitingPayment", label: "Chờ thanh toán" },
  { value: "Processing", label: "Đang xử lý" },
  { value: "Shipped", label: "Đang giao" },
  { value: "Completed", label: "Hoàn thành" },
  { value: "Cancelled", label: "Đã hủy" },
];

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("status") ?? "ALL";
  const [activeTab, setActiveTab] = React.useState(initialTab);
  const { user } = useSession();

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ status: activeTab }),
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<{
        items?: OrderSummaryDto[];
        data?: OrderSummaryDto[] | { items?: OrderSummaryDto[] };
      }>("/api/v1/me/orders", {
        params: {
          status: activeTab === "ALL" ? undefined : activeTab,
          page: 1,
          size: 30,
        },
      });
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

  const orders = ordersQuery.data ?? [];

  return (
    <div className="rounded-2xl bg-surface p-5 sm:p-6">
      <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">Đơn hàng của tôi</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
        <TabsList>
          {ORDER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {ordersQuery.isLoading ? (
        <div className="mt-5 space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          className="mt-5 border-0"
          icon={<Package size={22} />}
          title="Chưa có đơn hàng nào"
          description="Không có đơn hàng nào ở trạng thái này."
          action={
            <Button asChild size="sm">
              <Link href="/catalog">Khám phá sản phẩm</Link>
            </Button>
          }
        />
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="py-4">
              <Link
                href={`/account/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-md px-2 py-1 transition-colors hover:bg-surface-subtle"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums text-sm font-bold text-fg">
                      Đơn #{order.orderCode ?? order.id}
                    </span>
                    {(() => {
                      const meta = getOrderStatusMeta(order.status);
                      return <Badge tone={meta.tone}>{meta.label}</Badge>;
                    })()}
                    {order.paymentMethod && (
                      <Badge tone="neutral">{order.paymentMethod}</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-fg-muted">
                    Đặt lúc {formatDateTime(order.createdAt)}
                    {order.itemCount ? ` · ${order.itemCount} sản phẩm` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-sm font-bold text-primary">
                    {formatVND(order.totalMinor)}
                  </span>
                  <CaretRight size={16} className="text-fg-subtle" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <React.Suspense
      fallback={
        <div className="rounded-2xl bg-surface p-5 sm:p-6">
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <OrdersContent />
    </React.Suspense>
  );
}
