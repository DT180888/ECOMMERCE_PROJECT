import { useQuery } from "@tanstack/react-query";
import {
  ArrowsClockwise,
  Coins,
  CurrencyDollar,
  Percent,
  ShoppingBag,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import {
  DeepReportsSection,
  growthBadge,
  statsApi,
  useUrlDateRange,
} from "@/features/overview";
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
import { Skeleton } from "@/components/ui/skeleton";

function formatCompactVndAxis(value: number): string {
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    const num = value / 1_000_000_000;
    return `${Number.isInteger(num) ? num : num.toFixed(1)}B`;
  }
  if (abs >= 1_000_000) {
    const num = value / 1_000_000;
    return `${Number.isInteger(num) ? num : num.toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }
  return String(Math.round(value));
}

export function ReportsPage() {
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

  const profitMarginQuery = useQuery({
    queryKey: ["stats", "profit-margin", range.from, range.to, range.interval],
    queryFn: () =>
      statsApi.getProfitMargin(range.from, range.to, range.interval),
  });

  const kpis = kpisQuery.data;
  const rows = chartQuery.data ?? [];
  const profitMargin = profitMarginQuery.data;
  const marginSummary = profitMargin?.summary;
  const marginSeries = profitMargin?.series ?? [];

  const isFetching =
    kpisQuery.isFetching ||
    chartQuery.isFetching ||
    profitMarginQuery.isFetching;
  const hasError =
    kpisQuery.isError || chartQuery.isError || profitMarginQuery.isError;

  const handleRefresh = () => {
    void kpisQuery.refetch();
    void chartQuery.refetch();
    void profitMarginQuery.refetch();
  };

  const revDelta = kpis ? growthBadge(kpis.revenueGrowthPercent) : null;
  const ordDelta = kpis ? growthBadge(kpis.ordersGrowthPercent) : null;
  const aovDelta = kpis
    ? growthBadge(kpis.averageOrderValueGrowthPercent)
    : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Báo cáo doanh thu & Hiệu suất"
        description={`Đối soát chi tiết theo kỳ và xuất báo cáo CSV (${formatDate(range.from)} → ${formatDate(range.to)}).`}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <ArrowsClockwise
              className={isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"}
              aria-hidden="true"
            />
            Làm mới
          </Button>
        }
      />

      <DateRangeBar value={range} onChange={setRange} />

      {hasError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-bg px-4 py-3 text-xs text-danger"
        >
          <div className="flex items-center gap-2">
            <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Không thể tải đầy đủ số liệu đối soát. Vui lòng thử lại để tránh
              sai lệch.
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            Thử lại
          </Button>
        </div>
      )}

      {/* Tonal Accounting Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3.5 shadow-card">
          <div>
            <div className="text-xs text-foreground-muted">Doanh thu kỳ</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
              {kpisQuery.isLoading ? (
                <Skeleton className="h-5 w-24" />
              ) : kpisQuery.isError ? (
                "—"
              ) : (
                formatCurrency(kpis?.totalRevenueMinor ?? 0)
              )}
            </div>
          </div>
          {revDelta && (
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
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3.5 shadow-card">
          <div>
            <div className="text-xs text-foreground-muted">Số đơn hợp lệ</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
              {kpisQuery.isLoading ? (
                <Skeleton className="h-5 w-16" />
              ) : kpisQuery.isError ? (
                "—"
              ) : (
                formatNumber(kpis?.totalOrders ?? 0)
              )}
            </div>
          </div>
          {ordDelta && (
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
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3.5 shadow-card">
          <div>
            <div className="text-xs text-foreground-muted">
              Giá trị đơn TB (AOV)
            </div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
              {kpisQuery.isLoading ? (
                <Skeleton className="h-5 w-24" />
              ) : kpisQuery.isError ? (
                "—"
              ) : (
                formatCurrency(kpis?.averageOrderValueMinor ?? 0)
              )}
            </div>
          </div>
          {aovDelta && (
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
          )}
        </div>
      </div>

      {/* Gross Profit Margin (COGS & Gross Margin) */}
      <section className="space-y-3" aria-label="Hiệu quả Lợi nhuận gộp">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Hiệu quả Lợi nhuận gộp (COGS &amp; Gross Margin)
            </h2>
            <p className="text-xs text-foreground-muted">
              Đối chiếu doanh thu thuần, giá vốn theo lô FEFO (COGS) và biên lợi
              nhuận gộp trong kỳ
            </p>
          </div>
          {marginSummary && (
            <Badge variant="neutral">
              {formatNumber(marginSummary.paidOrdersCount)} đơn đã thanh toán
            </Badge>
          )}
        </div>

        {marginSummary && marginSummary.unallocatedOrdersCount > 0 && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-warning-bg px-4 py-2.5 text-xs text-warning"
          >
            <WarningCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>
              Có{" "}
              <strong className="font-mono font-semibold">
                {formatNumber(marginSummary.unallocatedOrdersCount)}
              </strong>{" "}
              đơn hàng cũ chưa có snapshot giá vốn theo lô (batch cost), nên giá
              vốn (COGS) của các đơn này đang tính bằng 0đ và biên lợi nhuận gộp
              có thể cao hơn thực tế.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Doanh thu thuần"
            tone="primary"
            icon={<CurrencyDollar className="h-4 w-4" aria-hidden="true" />}
            value={
              profitMarginQuery.isLoading ? (
                <Skeleton className="h-6 w-28" />
              ) : profitMarginQuery.isError ? (
                "—"
              ) : (
                formatCurrency(marginSummary?.netRevenueMinor ?? 0)
              )
            }
            subValue={
              marginSummary
                ? `Tổng thu gồm ship/thuế: ${formatCurrency(marginSummary.grossTotalMinor)}`
                : undefined
            }
          />

          <KpiCard
            label="Giá vốn (COGS)"
            tone="warning"
            icon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
            value={
              profitMarginQuery.isLoading ? (
                <Skeleton className="h-6 w-28" />
              ) : profitMarginQuery.isError ? (
                "—"
              ) : (
                formatCurrency(marginSummary?.cogsMinor ?? 0)
              )
            }
            subValue={
              marginSummary
                ? `Tính trên ${formatNumber(marginSummary.paidOrdersCount)} đơn hợp lệ`
                : undefined
            }
          />

          <KpiCard
            label="Lợi nhuận gộp"
            tone="success"
            icon={<Coins className="h-4 w-4" aria-hidden="true" />}
            value={
              profitMarginQuery.isLoading ? (
                <Skeleton className="h-6 w-28" />
              ) : profitMarginQuery.isError ? (
                "—"
              ) : (
                formatCurrency(marginSummary?.grossProfitMinor ?? 0)
              )
            }
            subValue={
              marginSummary
                ? `Ship: ${formatCurrency(marginSummary.shippingMinor)} · Thuế: ${formatCurrency(marginSummary.taxMinor)}`
                : undefined
            }
          />

          <KpiCard
            label="Biên lợi nhuận gộp %"
            tone={
              (marginSummary?.grossMarginPercent ?? 0) >= 20
                ? "success"
                : (marginSummary?.grossMarginPercent ?? 0) > 0
                  ? "primary"
                  : "default"
            }
            icon={<Percent className="h-4 w-4" aria-hidden="true" />}
            value={
              profitMarginQuery.isLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : profitMarginQuery.isError ? (
                "—"
              ) : (
                `${(marginSummary?.grossMarginPercent ?? 0).toFixed(2)}%`
              )
            }
            subValue="Lợi nhuận gộp / Doanh thu thuần"
          />
        </div>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>So sánh Doanh thu thuần, COGS &amp; Lợi nhuận gộp</CardTitle>
              <CardDescription>
                Biến động giá vốn và lợi nhuận gộp theo từng mốc thời gian
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {profitMarginQuery.isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : marginSeries.length === 0 ? (
              <div className="py-12 text-center text-xs text-foreground-subtle">
                Chưa có dữ liệu lợi nhuận gộp trong khoảng thời gian này.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={marginSeries}
                    margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border-subtle)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "var(--color-fg-subtle)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCompactVndAxis}
                      tick={{ fontSize: 11, fill: "var(--color-fg-subtle)" }}
                      tickLine={false}
                      axisLine={false}
                      width={52}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--color-surface)",
                        border: "none",
                        boxShadow: "var(--shadow-popover)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(val, name) => {
                        const num = Number(val ?? 0);
                        if (name === "netRevenueMinor") {
                          return [formatCurrency(num), "Doanh thu thuần"];
                        }
                        if (name === "cogsMinor") {
                          return [formatCurrency(num), "Giá vốn (COGS)"];
                        }
                        if (name === "grossProfitMinor") {
                          return [formatCurrency(num), "Lợi nhuận gộp"];
                        }
                        return [String(num), String(name)];
                      }}
                      labelFormatter={(label) => `Mốc: ${String(label)}`}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px" }}
                      formatter={(value) => {
                        if (value === "netRevenueMinor") return "Doanh thu thuần";
                        if (value === "cogsMinor") return "Giá vốn (COGS)";
                        if (value === "grossProfitMinor") return "Lợi nhuận gộp";
                        return value;
                      }}
                    />
                    <Bar
                      dataKey="netRevenueMinor"
                      fill="var(--color-primary)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="cogsMinor"
                      fill="var(--color-warning)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Line
                      type="monotone"
                      dataKey="grossProfitMinor"
                      stroke="var(--color-success)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <DeepReportsSection
        fromDate={range.from}
        toDate={range.to}
        timelineRows={rows}
        timelineLoading={chartQuery.isLoading}
      />
    </div>
  );
}
