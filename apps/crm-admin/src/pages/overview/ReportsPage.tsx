import { useQuery } from "@tanstack/react-query";
import { formatCurrency, formatNumber } from "@/lib/format";
import { statsApi } from "@/services/statsApi";
import { DateRangeBar } from "@/components/ui/date-range-bar";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { DeepReportsSection } from "@/components/overview/DeepReportsTabs";
import { growthBadge, useUrlDateRange } from "./shared";

export function ReportsPage() {
  const [range, setRange] = useUrlDateRange("30d");

  const kpisQuery = useQuery({
    queryKey: ["stats", "kpis", range.from, range.to],
    queryFn: () => statsApi.getKpis(range.from, range.to),
  });

  const chartQuery = useQuery({
    queryKey: ["stats", "revenue-chart", range.from, range.to, range.interval],
    queryFn: () => statsApi.getRevenueChart(range.from, range.to, range.interval),
  });

  const kpis = kpisQuery.data;
  const rows = chartQuery.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Báo cáo doanh thu & Hiệu suất"
        description={`Đối soát số liệu thực từ ECommerce_API (${range.from} → ${range.to}).`}
      />

      <DateRangeBar value={range} onChange={setRange} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <KpiCard
          label="Doanh thu kỳ chọn"
          value={
            kpisQuery.isLoading
              ? "..."
              : formatCurrency(kpis?.totalRevenueMinor ?? 0)
          }
          delta={kpis ? growthBadge(kpis.revenueGrowthPercent).label : undefined}
          deltaTone={
            kpis ? growthBadge(kpis.revenueGrowthPercent).tone : "neutral"
          }
        />
        <KpiCard
          label="Số đơn hợp lệ"
          value={
            kpisQuery.isLoading ? "..." : formatNumber(kpis?.totalOrders ?? 0)
          }
          delta={kpis ? growthBadge(kpis.ordersGrowthPercent).label : undefined}
          deltaTone={
            kpis ? growthBadge(kpis.ordersGrowthPercent).tone : "neutral"
          }
        />
        <KpiCard
          label="Giá trị đơn TB (AOV)"
          value={
            kpisQuery.isLoading
              ? "..."
              : formatCurrency(kpis?.averageOrderValueMinor ?? 0)
          }
          delta={
            kpis
              ? growthBadge(kpis.averageOrderValueGrowthPercent).label
              : undefined
          }
          deltaTone={
            kpis
              ? growthBadge(kpis.averageOrderValueGrowthPercent).tone
              : "neutral"
          }
        />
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
