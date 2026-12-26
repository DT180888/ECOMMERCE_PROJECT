import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowClockwise,
  ArrowRight,
  ChartBar,
  Coins,
  CurrencyDollar,
  ShoppingBag,
  Users,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
} from "@/lib/format";
import {
  growthBadge,
  OperationsActionBar,
  OrderPipelineCard,
  statsApi,
  useUrlDateRange,
} from "@/features/overview";
import { ORDER_STATUS_META } from "@/features/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DateRangeBar } from "@/components/ui/date-range-bar";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import {
  CardListSkeleton,
  KpiGridSkeleton,
  Skeleton,
  TableSkeletonRows,
} from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const INTERVAL_LABELS: Record<string, string> = {
  auto: "Tự động",
  day: "Theo ngày",
  week: "Theo tuần",
  month: "Theo tháng",
};

function formatCompactVndAxis(value: number): string {
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    const num = value / 1_000_000_000;
    return `${Number.isInteger(num) ? num : num.toFixed(1)} Tỷ`;
  }
  if (abs >= 1_000_000) {
    const num = value / 1_000_000;
    return `${Number.isInteger(num) ? num : num.toFixed(1)} Tr`;
  }
  if (abs >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }
  return `${Math.round(value)}đ`;
}

export function DashboardPage() {
  const [range, setRange] = useUrlDateRange("30d");

  const kpisQuery = useQuery({
    queryKey: ["stats", "kpis", range.from, range.to],
    queryFn: () => statsApi.getKpis(range.from, range.to),
  });

  const chartQuery = useQuery({
    queryKey: ["stats", "revenue-chart", range.from, range.to, range.interval],
    queryFn: () =>
      statsApi.getRevenueChart(range.from, range.to, range.interval),
  });

  const topSellingQuery = useQuery({
    queryKey: ["stats", "top-selling", range.from, range.to],
    queryFn: () => statsApi.getTopSelling(range.from, range.to, 5),
  });

  const recentOrdersQuery = useQuery({
    queryKey: ["stats", "recent-orders"],
    queryFn: () => statsApi.getRecentOrders(6),
  });

  const lowStockQuery = useQuery({
    queryKey: ["stats", "low-stock-alerts"],
    queryFn: () => statsApi.getLowStockAlerts(6),
  });

  const expiringBatchesQuery = useQuery({
    queryKey: ["inventory", "expiring-batches", 30],
    queryFn: () => statsApi.getExpiringBatches(30),
  });

  const hasError = kpisQuery.isError || chartQuery.isError;
  const errorMsg =
    (kpisQuery.error instanceof Error && kpisQuery.error.message) ||
    (chartQuery.error instanceof Error && chartQuery.error.message) ||
    "Không thể tải dữ liệu tổng quan từ máy chủ.";
  const isAnyFetching =
    kpisQuery.isFetching ||
    chartQuery.isFetching ||
    topSellingQuery.isFetching ||
    recentOrdersQuery.isFetching ||
    lowStockQuery.isFetching;

  const kpis = kpisQuery.data;
  const revDelta = growthBadge(kpis?.revenueGrowthPercent ?? 0);
  const ordDelta = growthBadge(kpis?.ordersGrowthPercent ?? 0);
  const aovDelta = growthBadge(kpis?.averageOrderValueGrowthPercent ?? 0);
  const cusDelta = growthBadge(kpis?.customersGrowthPercent ?? 0);

  const refetchAll = () => {
    void kpisQuery.refetch();
    void chartQuery.refetch();
    void topSellingQuery.refetch();
    void recentOrdersQuery.refetch();
    void lowStockQuery.refetch();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bảng điều khiển"
        description={`Tổng quan kinh doanh và tác vụ cần xử lý từ ${formatDate(range.from)} đến ${formatDate(range.to)}.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="md"
              disabled={isAnyFetching}
              aria-busy={isAnyFetching}
              onClick={refetchAll}
            >
              <ArrowClockwise
                className={`h-4 w-4 ${isAnyFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {isAnyFetching ? "Đang tải..." : "Làm mới"}
            </Button>
            <Button variant="outline" asChild>
              <Link to="/overview/reports">
                <ChartBar className="h-4 w-4" aria-hidden="true" />
                Báo cáo chuyên sâu
              </Link>
            </Button>
            <Button variant="primary" asChild>
              <Link to="/orders/list">
                Xem đơn hàng
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        }
      />

      <OperationsActionBar
        kpis={kpis}
        lowStockCount={(lowStockQuery.data ?? []).length}
        isLoading={kpisQuery.isLoading || lowStockQuery.isLoading}
      />

      <div className="space-y-3 border-t border-border-subtle pt-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
          Hiệu quả kinh doanh theo kỳ
        </div>
        <DateRangeBar value={range} onChange={setRange} />
      </div>

      {hasError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          <span className="flex items-center gap-2">
            <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {errorMsg}
          </span>
          <Button variant="outline" size="sm" onClick={refetchAll}>
            Thử lại
          </Button>
        </div>
      )}

      {/* KPI Strip */}
      {kpisQuery.isLoading ? (
        <KpiGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Doanh thu trong kỳ"
            value={formatCurrency(kpis?.totalRevenueMinor ?? 0)}
            tone="primary"
            icon={<CurrencyDollar className="h-5 w-5" aria-hidden="true" />}
            subValue={
              <Badge
                variant={
                  revDelta.tone === "positive"
                    ? "success"
                    : revDelta.tone === "negative"
                      ? "danger"
                      : "neutral"
                }
              >
                {revDelta.label}
              </Badge>
            }
          />
          <KpiCard
            label="Đơn hàng trong kỳ"
            value={formatNumber(kpis?.totalOrders ?? 0)}
            tone="default"
            icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
            subValue={
              <Badge
                variant={
                  ordDelta.tone === "positive"
                    ? "success"
                    : ordDelta.tone === "negative"
                      ? "danger"
                      : "neutral"
                }
              >
                {ordDelta.label}
              </Badge>
            }
          />
          <KpiCard
            label="Giá trị đơn TB (AOV)"
            value={formatCurrency(kpis?.averageOrderValueMinor ?? 0)}
            tone="default"
            icon={<Coins className="h-5 w-5" aria-hidden="true" />}
            subValue={
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <Badge
                  variant={
                    aovDelta.tone === "positive"
                      ? "success"
                      : aovDelta.tone === "negative"
                        ? "danger"
                        : "neutral"
                  }
                >
                  {aovDelta.label}
                </Badge>
                {kpis && (
                  <span>· {formatNumber(kpis.totalProducts)} SP đang bán</span>
                )}
              </span>
            }
          />
          <KpiCard
            label="Khách mua trong kỳ"
            value={formatNumber(kpis?.totalCustomers ?? 0)}
            tone="default"
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            subValue={
              <Badge
                variant={
                  cusDelta.tone === "positive"
                    ? "success"
                    : cusDelta.tone === "negative"
                      ? "danger"
                      : "neutral"
                }
              >
                {cusDelta.label}
              </Badge>
            }
          />
        </div>
      )}

      {/* Order Fulfillment Pipeline */}
      <OrderPipelineCard
        pipeline={kpis?.orderPipeline}
        isLoading={kpisQuery.isLoading}
      />

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Xu hướng doanh thu theo thời gian</CardTitle>
              <CardDescription>
                Mốc {formatDate(range.from)} → {formatDate(range.to)} ·{" "}
                {INTERVAL_LABELS[range.interval] ?? range.interval}
              </CardDescription>
            </div>
            <Badge variant="primary" dot>
              {(chartQuery.data ?? []).length} điểm dữ liệu
            </Badge>
          </CardHeader>
          <CardContent>
            {chartQuery.isLoading ? (
              <Skeleton className="h-72 w-full rounded-xl" />
            ) : (chartQuery.data ?? []).length === 0 ? (
              <div className="flex h-72 items-center justify-center rounded-xl bg-surface-subtle/60 text-xs text-foreground-subtle">
                Không có dữ liệu doanh thu trong khoảng thời gian đã chọn.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartQuery.data ?? []}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border-subtle)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="var(--color-fg-subtle)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--color-fg-subtle)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={formatCompactVndAxis}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--color-surface)",
                        border: "none",
                        boxShadow: "var(--shadow-popover)",
                        color: "var(--color-fg)",
                        borderRadius: "12px",
                      }}
                      formatter={(value: number) => [
                        formatCurrency(value),
                        "Doanh thu",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenueMinor"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      fill="var(--color-primary-soft)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Sản phẩm bán chạy</CardTitle>
              <CardDescription>
                Top SKU theo số lượng bán trong kỳ
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {topSellingQuery.isLoading ? (
              <Skeleton className="h-56 w-full rounded-xl" />
            ) : topSellingQuery.isError ? (
              <div
                role="alert"
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-danger-bg px-3 py-8 text-center text-xs text-danger"
              >
                <span>Không thể tải danh sách sản phẩm bán chạy.</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void topSellingQuery.refetch()}
                >
                  Thử lại
                </Button>
              </div>
            ) : (topSellingQuery.data ?? []).length === 0 ? (
              <div className="rounded-xl bg-surface-subtle/60 py-10 text-center text-xs text-foreground-subtle">
                Chưa có dữ liệu bán hàng trong kỳ.
              </div>
            ) : (
              <>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topSellingQuery.data ?? []}
                      layout="vertical"
                      margin={{ left: 8, right: 12 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--color-border-subtle)"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        stroke="var(--color-fg-subtle)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="productName"
                        stroke="var(--color-fg-muted)"
                        fontSize={11}
                        width={96}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v: string) =>
                          v.length > 14 ? `${v.slice(0, 14)}…` : v
                        }
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--color-surface)",
                          border: "none",
                          boxShadow: "var(--shadow-popover)",
                          color: "var(--color-fg)",
                          borderRadius: "12px",
                        }}
                        formatter={(value: number) => [
                          formatNumber(value),
                          "Đã bán",
                        ]}
                      />
                      <Bar
                        dataKey="totalQuantitySold"
                        fill="var(--color-primary)"
                        radius={[0, 6, 6, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5 rounded-xl bg-surface-subtle p-3 text-xs">
                  {(topSellingQuery.data ?? []).map((item) => (
                    <div
                      key={item.skuId}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-foreground-muted">
                        {item.productName}
                      </span>
                      <span className="shrink-0 font-mono font-medium text-foreground tabular-nums">
                        {item.totalQuantitySold} ·{" "}
                        {formatCurrency(item.totalRevenueMinor)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Đơn hàng gần đây</CardTitle>
              <CardDescription>
                Đơn mới nhất từ hệ thống đặt hàng
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/orders/list">Quản lý tất cả</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recentOrdersQuery.isError ? (
              <div
                role="alert"
                className="m-4 flex items-center justify-between gap-3 rounded-xl bg-danger-bg px-4 py-3 text-xs text-danger"
              >
                <span>Không thể tải danh sách đơn hàng gần đây.</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void recentOrdersQuery.refetch()}
                >
                  Thử lại
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 p-4 pt-1 sm:hidden">
              {recentOrdersQuery.isLoading ? (
                <CardListSkeleton count={4} itemClassName="h-20" />
              ) : (recentOrdersQuery.data ?? []).length === 0 ? (
                <div className="py-8 text-center text-sm text-foreground-subtle">
                  Chưa có đơn hàng.
                </div>
              ) : (
                (recentOrdersQuery.data ?? []).map((order) => {
                  const meta = ORDER_STATUS_META[order.status] ?? {
                    label: `Status ${order.status}`,
                    tone: "neutral" as const,
                  };
                  return (
                    <Link
                      key={order.orderId}
                      to={`/orders/list/${order.orderId}`}
                      className="block rounded-xl bg-surface-subtle p-3.5 transition-colors hover:bg-surface-hover"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-sm font-medium text-primary-ink">
                            {order.orderNumber}
                          </div>
                          <div className="truncate text-xs text-foreground-muted">
                            {order.email ?? "—"}
                          </div>
                        </div>
                        <Badge dot variant={meta.tone} className="shrink-0">
                          {meta.label}
                        </Badge>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-foreground-subtle tabular-nums">
                        <span className="font-mono">
                          {formatDateTime(order.createdAt)}
                        </span>
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(order.totalMinor ?? 0)}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            <div className="hidden px-5 pb-5 pt-2 sm:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-surface-subtle">
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Tổng tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrdersQuery.isLoading ? (
                    <TableSkeletonRows cols={5} rows={5} />
                  ) : (recentOrdersQuery.data ?? []).length === 0 ? (
                    <TableRow className="hover:bg-surface">
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-foreground-subtle"
                      >
                        Chưa có đơn hàng.
                      </TableCell>
                    </TableRow>
                  ) : (
                    (recentOrdersQuery.data ?? []).map((order) => {
                      const meta = ORDER_STATUS_META[order.status] ?? {
                        label: `Status ${order.status}`,
                        tone: "neutral" as const,
                      };
                      return (
                        <TableRow key={order.orderId}>
                          <TableCell className="font-mono font-medium text-primary-ink">
                            <Link
                              to={`/orders/list/${order.orderId}`}
                              className="hover:underline"
                            >
                              {order.orderNumber}
                            </Link>
                          </TableCell>
                          <TableCell className="text-foreground-muted">
                            {order.email ?? "—"}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-foreground-muted tabular-nums">
                            {formatDateTime(order.createdAt)}
                          </TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {formatCurrency(order.totalMinor ?? 0)}
                          </TableCell>
                          <TableCell>
                            <Badge dot variant={meta.tone}>
                              {meta.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Cảnh báo tồn kho thấp</CardTitle>
              <CardDescription>
                SKU có tồn khả dụng chạm ngưỡng nhập
              </CardDescription>
            </div>
            <Badge
              variant={
                lowStockQuery.isError
                  ? "danger"
                  : (lowStockQuery.data?.length ?? 0) > 0
                    ? "warning"
                    : "success"
              }
            >
              {lowStockQuery.isError
                ? "Lỗi tải"
                : `${lowStockQuery.data?.length ?? 0} SKU`}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {lowStockQuery.isLoading ? (
              <CardListSkeleton count={4} itemClassName="h-14" />
            ) : lowStockQuery.isError ? (
              <div
                role="alert"
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-danger-bg px-3 py-8 text-center text-xs text-danger"
              >
                <span>Không thể kiểm tra tồn kho từ máy chủ.</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void lowStockQuery.refetch()}
                >
                  Thử lại
                </Button>
              </div>
            ) : (lowStockQuery.data ?? []).length === 0 ? (
              <div className="rounded-xl bg-surface-subtle/60 py-8 text-center text-xs text-foreground-subtle">
                Tồn kho đều đạt ngưỡng an toàn.
              </div>
            ) : (
              (lowStockQuery.data ?? []).map((sku) => (
                <Link
                  key={sku.skuId}
                  to={`/catalog/products/${sku.productId}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs transition-colors hover:bg-surface-hover"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {sku.productName}
                    </div>
                    <div className="font-mono text-[11px] text-foreground-subtle">
                      {sku.skuCode}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono font-semibold text-danger tabular-nums">
                      Còn {sku.quantityOnHand}
                    </div>
                    <div className="text-[11px] text-foreground-subtle">
                      Ngưỡng {sku.reorderPoint}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Expiring Batches Alert (FMCG / Convenience Store) */}
      {(expiringBatchesQuery.data?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Cảnh báo hàng cận date</CardTitle>
              <CardDescription>
                Các lô hàng sắp hết hạn trong 30 ngày tới (FEFO)
              </CardDescription>
            </div>
            <Badge variant="warning">
              {expiringBatchesQuery.data?.length ?? 0} Lô hàng
            </Badge>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {(expiringBatchesQuery.data ?? []).slice(0, 6).map((b) => (
              <div
                key={b.batchId}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">
                    {b.productName}
                  </div>
                  <div className="text-[11px] text-foreground-subtle">
                    Lô {b.batchCode} • {b.skuCode}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div
                    className={`font-semibold tabular-nums ${
                      b.isExpired ? "text-danger" : "text-warning"
                    }`}
                  >
                    {b.isExpired ? "Đã hết hạn" : `Còn ${b.daysRemaining} ngày`}
                  </div>
                  <div className="text-[11px] text-foreground-subtle">
                    SL: {b.quantityOnHand}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
