import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Package } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accountApi, StatusBadge } from "@/features/account";
import {
  formatDateTime,
  formatVND,
  getOrderStatusMeta,
} from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { queryKeys } from "@/lib/queryKeys";

const PAGE_SIZE = 10;

const ORDER_TABS = [
  { key: "all", label: "Tất cả" },
  { key: "awaiting", label: "Chờ thanh toán" },
  { key: "processing", label: "Đang xử lý" },
  { key: "shipping", label: "Đang giao" },
  { key: "completed", label: "Hoàn tất" },
  { key: "cancelled", label: "Đã hủy / Hoàn tiền" },
] as const;

type OrderTabKey = (typeof ORDER_TABS)[number]["key"];

function matchesOrderTab(status: number, tab: OrderTabKey): boolean {
  switch (tab) {
    case "all":
      return true;
    case "awaiting":
      return status === 0 || status === 1;
    case "processing":
      return status === 2 || status === 3;
    case "shipping":
      return status === 4;
    case "completed":
      return status === 5 || status === 8;
    case "cancelled":
      return status === 6 || status === 7;
  }
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<OrderTabKey>("all");
  const [page, setPage] = useState(1);

  const isFiltered = activeTab !== "all";
  const queryParams = isFiltered
    ? { page: 1, size: 50 }
    : { page, size: PAGE_SIZE };

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list(queryParams),
    queryFn: () => accountApi.getOrders(queryParams),
  });

  const rawItems = ordersQuery.data?.items ?? [];
  const filteredItems = isFiltered
    ? rawItems.filter((item) => matchesOrderTab(item.status, activeTab))
    : rawItems;

  const totalCount = isFiltered
    ? filteredItems.length
    : (ordersQuery.data?.total ?? 0);

  const displayedItems = isFiltered
    ? filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filteredItems;

  const handleTabChange = (nextTab: string) => {
    setActiveTab(nextTab as OrderTabKey);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Đơn hàng của tôi
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Tra cứu trạng thái thanh toán, vận chuyển và yêu cầu hỗ trợ đơn hàng.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {ORDER_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {ordersQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : displayedItems.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Không có đơn hàng nào"
          description={
            isFiltered
              ? "Không tìm thấy đơn hàng ở trạng thái này."
              : "Bạn chưa đặt đơn hàng nào."
          }
          action={
            isFiltered ? (
              <Button variant="outline" onClick={() => handleTabChange("all")}>
                Xem tất cả đơn hàng
              </Button>
            ) : (
              <Button asChild>
                <Link to="/catalog">Khám phá sản phẩm</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            {displayedItems.map((order) => (
              <div
                key={order.orderId}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={buildImgSrc(order.firstItemImageUrl)}
                    alt={order.firstItemProductName || order.orderNumber}
                    className="h-16 w-16 shrink-0 rounded-lg border border-border bg-surface-subtle object-cover"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-foreground">
                        #{order.orderNumber}
                      </span>
                      <StatusBadge meta={getOrderStatusMeta(order.status)} />
                    </div>
                    <p className="truncate text-sm text-foreground">
                      {order.firstItemProductName || "Sản phẩm"}
                      {order.itemCount > 1
                        ? ` (+${order.itemCount - 1} sản phẩm)`
                        : ""}
                    </p>
                    <p className="text-xs text-foreground-muted">
                      Đặt lúc {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 ml-auto">
                  <div className="text-right">
                    <p className="text-xs text-foreground-muted">Tổng cộng</p>
                    <p className="text-base font-semibold text-foreground price-text">
                      {formatVND(order.totalMinor)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/account/orders/${order.orderId}`}>
                      Xem chi tiết
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={totalCount}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
