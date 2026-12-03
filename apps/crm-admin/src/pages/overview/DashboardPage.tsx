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
  WarningCircle,
} from "@phosphor-icons/react";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { statsApi } from "@/features/overview";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { growthBadge, useUrlDateRange } from "@/features/overview";

export function DashboardPage() {
  const [range, setRange] = useUrlDateRange("30d");

  const kpisQuery = useQuery({
    queryKey: ["stats", "kpis", range.from, range.to],
    queryFn: () => statsApi.getKpis(range.from, range.to),
  });

  const chartQuery = useQuery({
    queryKey: ["stats", "revenue-chart", range.from, range.to, range.interval],
    queryFn: () => statsApi.getRevenueChart(range.from, range.to, range.interval),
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

  const hasError = kpisQuery.isError || chartQuery.isError;
  const errorMsg =
    (kpisQuery.error instanceof Error && kpisQuery.error.message) ||
    (chartQuery.error instanceof Error && chartQuery.error.message) ||
    "Không thể kết nối đến ECommerce_API.";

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
        title="Bảng điều khiển vận hành"
        description={`Dữ liệu trực tiếp từ ECommerce_API (${range.from} → ${range.to}).`}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="md" onClick={refetchAll}>
              <ArrowClockwise className="h-4 w-4" aria-hidden="true" />
              Làm mới
            </Button>
            <Button variant="cta" asChild>
              <Link to="/orders/list">
                Xem đơn hàng
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        }
      />

      <DateRangeBar value={range} onChange={setRange} />

      {hasError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger"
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Doanh thu trong kỳ"
          value={
            kpisQuery.isLoading
              ? "..."
              : formatCurrency(kpis?.totalRevenueMinor ?? 0)
          }
          delta={kpisQuery.isLoading ? undefined : revDelta.label}
          deltaTone={revDelta.tone}
          targetLabel="Chờ thanh toán"
          progressPercent={
            kpis && kpis.totalOrders > 0
              ? Math.max(
                  0,
                  Math.min(
                    100,
                    Math.round(
                      ((kpis.totalOrders - kpis.pendingPaymentsCount) /
                        kpis.totalOrders) *
                        100,
                    ),
                  ),
                )
              : 0
          }
        />
        <KpiCard
          label="Đơn hàng trong kỳ"
          value={
            kpisQuery.isLoading ? "..." : formatNumber(kpis?.totalOrders ?? 0)
          }
          delta={kpisQuery.isLoading ? undefined : ordDelta.label}
          deltaTone={ordDelta.tone}
          targetLabel={`Chờ thanh toán: ${kpis?.pendingPaymentsCount ?? 0}`}
          progressPercent={Math.min(100, (kpis?.totalOrders ?? 0) * 5)}
        />
        <KpiCard
          label="Giá trị đơn TB (AOV)"
          value={
            kpisQuery.isLoading
              ? "..."
              : formatCurrency(kpis?.averageOrderValueMinor ?? 0)
          }
          delta={kpisQuery.isLoading ? undefined : aovDelta.label}
          deltaTone={aovDelta.tone}
          targetLabel={`Tổng sản phẩm đang bán: ${kpis?.totalProducts ?? 0}`}
          progressPercent={Math.min(
            100,
            Math.round(((kpis?.averageOrderValueMinor ?? 0) / 3000000) * 100),
          )}
        />
        <KpiCard
          label="Khách mua trong kỳ"
          value={
            kpisQuery.isLoading
              ? "..."
              : formatNumber(kpis?.totalCustomers ?? 0)
          }
          delta={kpisQuery.isLoading ? undefined : cusDelta.label}
          deltaTone={cusDelta.tone}
          targetLabel="Cảnh báo sắp hết kho"
          progressPercent={Math.max(
            0,
            100 - (lowStockQuery.data?.length ?? 0) * 10,
          )}
        />
      </div>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Xu hướng doanh thu theo thời gian</CardTitle>
              <CardDescription>
                Mốc {range.from} → {range.to} · Nhóm theo {range.interval}
              </CardDescription>
            </div>
            <Badge variant="primary" dot>
              {(chartQuery.data ?? []).length} điểm dữ liệu
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartQuery.data ?? []}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border)"
                  />
                  <XAxis
                    dataKey="date"
                    stroke="var(--color-fg-subtle)"
                    fontSize={12}
                  />
                  <YAxis
                    stroke="var(--color-fg-subtle)"
                    fontSize={12}
                    tickFormatter={(v: number) => `${Math.round(v / 1000000)}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-fg)",
                      borderRadius: "8px",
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
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topSellingQuery.data ?? []}
                  layout="vertical"
                  margin={{ left: 8, right: 12 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border)"
                  />
                  <XAxis
                    type="number"
                    stroke="var(--color-fg-subtle)"
                    fontSize={11}
                  />
                  <YAxis
                    type="category"
                    dataKey="productName"
                    stroke="var(--color-fg-muted)"
                    fontSize={11}
                    width={96}
                    tickFormatter={(v: string) =>
                      v.length > 14 ? `${v.slice(0, 14)}…` : v
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-fg)",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatNumber(value), "Đã bán"]}
                  />
                  <Bar
                    dataKey="totalQuantitySold"
                    fill="var(--color-cta)"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-3 text-xs">
              {(topSellingQuery.data ?? []).length === 0 ? (
                <div className="text-foreground-subtle">
                  Chưa có dữ liệu bán hàng trong kỳ.
                </div>
              ) : (
                (topSellingQuery.data ?? []).map((item) => (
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
                ))
              )}
            </div>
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
          <CardContent className="p-4 pt-0">
            {/* Mobile (<640px): Card list */}
            <div className="space-y-2.5 sm:hidden">
              {(recentOrdersQuery.data ?? []).length === 0 ? (
                <div className="py-8 text-center text-sm text-foreground-subtle">
                  {recentOrdersQuery.isLoading ? "Đang tải..." : "Chưa có đơn hàng."}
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
                      className="block rounded-md border border-border bg-surface p-3 transition-colors hover:bg-surface-hover/50"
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

            {/* Tablet & Desktop (>=640px): Table */}
            <div className="hidden sm:block">
              <Table className="rounded-none border-0">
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
                  {(recentOrdersQuery.data ?? []).length === 0 ? (
                    <TableRow className="hover:bg-surface">
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-foreground-subtle"
                      >
                        {recentOrdersQuery.isLoading
                          ? "Đang tải..."
                          : "Chưa có đơn hàng."}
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
                (lowStockQuery.data?.length ?? 0) > 0 ? "warning" : "success"
              }
            >
              {lowStockQuery.data?.length ?? 0} SKU
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(lowStockQuery.data ?? []).length === 0 ? (
              <div className="py-8 text-center text-xs text-foreground-subtle">
                {lowStockQuery.isLoading
                  ? "Đang kiểm tra kho..."
                  : "Tồn kho đều đạt ngưỡng an toàn."}
              </div>
            ) : (
              (lowStockQuery.data ?? []).map((sku) => (
                <div
                  key={sku.skuId}
                  className="flex items-center justify-between gap-3 rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-xs"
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
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
