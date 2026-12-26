import { useQuery } from "@tanstack/react-query";
import { ArrowsClockwise, WarningCircle } from "@phosphor-icons/react";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import {
  DeepReportsSection,
  growthBadge,
  statsApi,
  useUrlDateRange,
} from "@/features/overview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateRangeBar } from "@/components/ui/date-range-bar";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";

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

  const kpis = kpisQuery.data;
  const rows = chartQuery.data ?? [];
  const isFetching = kpisQuery.isFetching || chartQuery.isFetching;
  const hasError = kpisQuery.isError || chartQuery.isError;

  const handleRefresh = () => {
    void kpisQuery.refetch();
    void chartQuery.refetch();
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

      <DeepReportsSection
        fromDate={range.from}
        toDate={range.to}
        timelineRows={rows}
        timelineLoading={chartQuery.isLoading}
      />
    </div>
  );
}
