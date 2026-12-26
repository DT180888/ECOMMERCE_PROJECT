import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Package } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accountApi, QueryErrorState, StatusBadge } from "@/features/account";
import {
  formatDateTime,
  formatVND,
  getOrderStatusMeta,
} from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import { queryKeys } from "@/lib/queryKeys";

const PAGE_SIZE = 10;

const ORDER_TABS = [
  { key: "all", label: "Tất cả", statuses: undefined },
  { key: "pending", label: "Chờ xác nhận", statuses: "0,1" },
  { key: "processing", label: "Đang xử lý", statuses: "2,3" },
  { key: "shipping", label: "Đang giao", statuses: "4" },
  { key: "completed", label: "Đã giao / Hoàn tất", statuses: "8,5" },
  { key: "cancelled", label: "Đã hủy / Hoàn tiền", statuses: "6,7" },
] as const;

type OrderTabKey = (typeof ORDER_TABS)[number]["key"];

function parseOrderTab(raw: string | null): OrderTabKey {
  if (raw && ORDER_TABS.some((t) => t.key === raw)) {
    return raw as OrderTabKey;
  }
  return "all";
}

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseOrderTab(searchParams.get("tab"));
  const [page, setPage] = useState(1);

  const isFiltered = activeTab !== "all";
  const activeTabConfig =
    ORDER_TABS.find((t) => t.key === activeTab) ?? ORDER_TABS[0];
  const queryParams = {
    page,
    size: PAGE_SIZE,
    ...(activeTabConfig.statuses ? { statuses: activeTabConfig.statuses } : {}),
  };

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list(queryParams),
    queryFn: () => accountApi.getOrders(queryParams),
  });

  const displayedItems = ordersQuery.data?.items ?? [];
  const totalCount = ordersQuery.data?.total ?? 0;

  const handleTabChange = (nextTab: string) => {
    const validTab = parseOrderTab(nextTab);
    setPage(1);
    if (validTab === "all") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: validTab }, { replace: true });
    }
  };

  return (
    <>
      <h1 className="sr-only">Đơn hàng của tôi</h1>
      <div className="flex flex-col gap-3 sm:gap-4">

      {/* Mobile: Select dropdown (< md) */}
      <div className="mobile-gutter md:hidden">
        <Select value={activeTab} onValueChange={handleTabChange}>
          <SelectTrigger
            aria-label="Lọc đơn hàng theo trạng thái"
            className="bg-surface shadow-card"
          >
            <SelectValue placeholder="Chọn trạng thái" />
          </SelectTrigger>
          <SelectContent>
            {ORDER_TABS.map((tab) => (
              <SelectItem key={tab.key} value={tab.key}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tablet & Desktop: 6-column evenly spaced Shopee-style bar (>= md) */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="hidden md:block"
      >
        <TabsList className="grid h-auto w-full grid-cols-6 overflow-hidden rounded-lg border border-border bg-surface p-0 shadow-card">
          {ORDER_TABS.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className="h-11 rounded-none border-b-2 border-transparent px-2 text-center text-xs text-foreground-muted hover:text-foreground focus-visible:ring-inset data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none xl:text-[13px]"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {ordersQuery.isLoading ? (
        <div className="space-y-3 px-4 sm:px-0">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : ordersQuery.isError ? (
        <div className="px-4 sm:px-0">
          <QueryErrorState
            title="Không thể tải danh sách đơn hàng"
            onRetry={() => void ordersQuery.refetch()}
            isRetrying={ordersQuery.isFetching}
          />
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="mobile-bleed-surface">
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
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-3">
            {displayedItems.map((order) => (
              <div
                key={order.orderId}
                className="mobile-bleed-surface flex flex-col gap-3.5 p-4 transition-colors hover:border-border-strong sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <img
                    src={buildImgSrc(order.firstItemImageUrl)}
                    alt={order.firstItemProductName || order.orderNumber}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-14 w-14 shrink-0 rounded-md bg-surface-subtle object-cover sm:h-16 sm:w-16"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="price-text font-mono text-sm font-semibold text-foreground">
                        #{order.orderNumber}
                      </span>
                      <StatusBadge meta={getOrderStatusMeta(order.status)} />
                    </div>
                    <p className="truncate text-sm text-foreground">
                      {order.firstItemProductName || "Sản phẩm"}
                      {order.itemCount > 1 && (
                        <span className="price-text text-foreground-muted">
                          {` (+${order.itemCount - 1} sản phẩm)`}
                        </span>
                      )}
                    </p>
                    <p className="price-text text-xs text-foreground-muted">
                      Đặt lúc {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border-subtle pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-foreground-muted">Tổng cộng</p>
                    <p className="price-text text-base font-bold text-primary">
                      {formatVND(order.totalMinor)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      to={`/account/orders/${order.orderId}`}
                      aria-label={`Xem chi tiết đơn hàng ${order.orderNumber}`}
                    >
                      Xem chi tiết
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 sm:px-0">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
      </div>
    </>
  );
}
