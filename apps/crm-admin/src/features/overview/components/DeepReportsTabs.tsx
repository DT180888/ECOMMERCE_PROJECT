import * as React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { DownloadSimple } from "@phosphor-icons/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  reportsApi,
  type BrandSalesItem,
  type CategorySalesItem,
  type PromotionRoiItem,
  type ReportExportType,
  type TopCustomerReportItem,
} from "@/features/overview";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataView } from "@/components/ui/data-view";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/lib/toast";

interface TimelineRow {
  date: string;
  ordersCount: number;
  revenueMinor: number;
}

type ReportTabKey =
  | "timeline"
  | "customers"
  | "sales-by-category"
  | "sales-by-brand"
  | "promotions-roi";

function formatCompactVnd(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
}

export function DeepReportsSection({
  fromDate,
  toDate,
  timelineRows,
  timelineLoading,
}: {
  fromDate: string;
  toDate: string;
  timelineRows: Array<{ date: string; ordersCount: number; revenueMinor: number }>;
  timelineLoading: boolean;
}) {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canExport = hasPermission(PERMISSIONS.Reports.Export);

  const [tab, setTab] = React.useState<ReportTabKey>("timeline");
  const [keyword, setKeyword] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [exporting, setExporting] = React.useState(false);

  const customersQuery = useQuery({
    queryKey: ["reports", "customers", fromDate, toDate, keyword, page, pageSize],
    queryFn: () =>
      reportsApi.getTopCustomers({
        fromDate,
        toDate,
        keyword,
        page,
        pageSize,
      }),
    enabled: tab === "customers",
  });

  const categorySalesQuery = useQuery({
    queryKey: ["reports", "sales-by-category", fromDate, toDate, keyword, page, pageSize],
    queryFn: () =>
      reportsApi.getSalesByCategory({
        fromDate,
        toDate,
        keyword,
        page,
        pageSize,
      }),
    enabled: tab === "sales-by-category",
  });

  const brandSalesQuery = useQuery({
    queryKey: ["reports", "sales-by-brand", fromDate, toDate, keyword, page, pageSize],
    queryFn: () =>
      reportsApi.getSalesByBrand({
        fromDate,
        toDate,
        keyword,
        page,
        pageSize,
      }),
    enabled: tab === "sales-by-brand",
  });

  const promoRoiQuery = useQuery({
    queryKey: ["reports", "promotions-roi", fromDate, toDate, keyword, page, pageSize],
    queryFn: () =>
      reportsApi.getPromotionsRoi({
        fromDate,
        toDate,
        keyword,
        page,
        pageSize,
      }),
    enabled: tab === "promotions-roi",
  });

  const timelineColumns = React.useMemo<ColumnDef<TimelineRow, unknown>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Mốc thời gian",
        cell: ({ row }) => (
          <span className="font-mono font-medium">{row.original.date}</span>
        ),
      },
      {
        accessorKey: "ordersCount",
        header: "Số đơn",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.ordersCount}
          </span>
        ),
      },
      {
        accessorKey: "revenueMinor",
        header: "Doanh thu",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.revenueMinor)}
          </span>
        ),
      },
      {
        id: "aov",
        header: "AOV ước tính",
        cell: ({ row }) => (
          <span className="font-mono text-foreground-subtle tabular-nums">
            {row.original.ordersCount > 0
              ? formatCurrency(
                  Math.round(row.original.revenueMinor / row.original.ordersCount),
                )
              : "—"}
          </span>
        ),
      },
    ],
    [],
  );

  const customerColumns = React.useMemo<
    ColumnDef<TopCustomerReportItem, unknown>[]
  >(
    () => [
      {
        accessorKey: "fullName",
        header: "Khách hàng",
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div>
              <Link
                to={`/customers/list/${c.userId}`}
                className="font-medium text-foreground hover:text-primary-ink hover:underline"
              >
                {c.fullName || c.email || "Khách hàng"}
              </Link>
              <div className="text-xs text-foreground-subtle">{c.email}</div>
            </div>
          );
        },
      },
      {
        accessorKey: "customerTier",
        header: "Hạng",
        cell: ({ row }) => (
          <Badge variant="primary">{row.original.customerTier}</Badge>
        ),
      },
      {
        accessorKey: "periodOrdersCount",
        header: "Số đơn",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.periodOrdersCount}
          </span>
        ),
      },
      {
        accessorKey: "periodSpendMinor",
        header: "Chi tiêu kỳ",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.periodSpendMinor)}
          </span>
        ),
      },
      {
        accessorKey: "averageOrderValueMinor",
        header: "AOV",
        cell: ({ row }) => (
          <span className="font-mono text-foreground-subtle tabular-nums">
            {formatCurrency(row.original.averageOrderValueMinor)}
          </span>
        ),
      },
      {
        accessorKey: "lastOrderDate",
        header: "Đơn gần nhất",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-subtle">
            {formatDate(row.original.lastOrderDate)}
          </span>
        ),
      },
    ],
    [],
  );

  const categoryColumns = React.useMemo<ColumnDef<CategorySalesItem, unknown>[]>(
    () => [
      {
        accessorKey: "categoryName",
        header: "Danh mục",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.categoryName}
          </span>
        ),
      },
      {
        accessorKey: "totalOrdersCount",
        header: "Số đơn",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {formatNumber(row.original.totalOrdersCount)}
          </span>
        ),
      },
      {
        accessorKey: "totalQuantitySold",
        header: "SL bán",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {formatNumber(row.original.totalQuantitySold)}
          </span>
        ),
      },
      {
        accessorKey: "totalRevenueMinor",
        header: "Doanh thu",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalRevenueMinor)}
          </span>
        ),
      },
      {
        accessorKey: "contributionPercentage",
        header: "Tỷ trọng",
        cell: ({ row }) => (
          <span className="font-mono text-primary-ink tabular-nums">
            {row.original.contributionPercentage.toFixed(1)}%
          </span>
        ),
      },
    ],
    [],
  );

  const brandColumns = React.useMemo<ColumnDef<BrandSalesItem, unknown>[]>(
    () => [
      {
        accessorKey: "brandName",
        header: "Thương hiệu",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.brandName}
          </span>
        ),
      },
      {
        accessorKey: "totalOrdersCount",
        header: "Số đơn",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {formatNumber(row.original.totalOrdersCount)}
          </span>
        ),
      },
      {
        accessorKey: "totalQuantitySold",
        header: "SL bán",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {formatNumber(row.original.totalQuantitySold)}
          </span>
        ),
      },
      {
        accessorKey: "totalRevenueMinor",
        header: "Doanh thu",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalRevenueMinor)}
          </span>
        ),
      },
      {
        accessorKey: "contributionPercentage",
        header: "Tỷ trọng",
        cell: ({ row }) => (
          <span className="font-mono text-primary-ink tabular-nums">
            {row.original.contributionPercentage.toFixed(1)}%
          </span>
        ),
      },
    ],
    [],
  );

  const promoRoiColumns = React.useMemo<ColumnDef<PromotionRoiItem, unknown>[]>(
    () => [
      {
        accessorKey: "promotionName",
        header: "Chương trình",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div>
              <Link
                to={`/marketing/promotions/${item.promotionId}`}
                className="font-medium text-foreground hover:text-primary-ink hover:underline"
              >
                {item.promotionName}
              </Link>
              <div className="font-mono text-xs text-primary-ink">
                {item.promotionCode}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "redemptionsCount",
        header: "Lượt dùng",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {formatNumber(row.original.redemptionsCount)}
          </span>
        ),
      },
      {
        accessorKey: "totalDiscountMinor",
        header: "Tổng giảm giá",
        cell: ({ row }) => (
          <span className="font-mono text-danger tabular-nums">
            {formatCurrency(row.original.totalDiscountMinor)}
          </span>
        ),
      },
      {
        accessorKey: "drivenRevenueMinor",
        header: "Doanh thu mang lại",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.drivenRevenueMinor)}
          </span>
        ),
      },
      {
        accessorKey: "revenueMultiplier",
        header: "Đòn bẩy (ROI)",
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-success tabular-nums">
            {row.original.revenueMultiplier.toFixed(2)}x
          </span>
        ),
      },
    ],
    [],
  );

  const handleExport = async () => {
    setExporting(true);
    try {
      if (tab === "timeline") {
        const header = "Moc thoi gian,So don hang,Doanh thu (VND)";
        const lines = timelineRows.map(
          (r) => `"${r.date}",${r.ordersCount},${r.revenueMinor}`,
        );
        const csv = "\uFEFF" + [header, ...lines].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bao-cao-doanh-thu-${fromDate}-${toDate}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast("Đã xuất file báo cáo CSV", "success");
        return;
      }
      await reportsApi.exportCsv(
        tab as ReportExportType,
        fromDate,
        toDate,
        keyword,
      );
      toast("Đã xuất file báo cáo CSV", "success");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Xuất báo cáo thất bại",
        "error",
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(val) => {
        setTab(val as ReportTabKey);
        setPage(1);
      }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="timeline">Theo mốc thời gian</TabsTrigger>
          <TabsTrigger value="customers">Khách hàng VIP</TabsTrigger>
          <TabsTrigger value="sales-by-category">Theo danh mục</TabsTrigger>
          <TabsTrigger value="sales-by-brand">Theo thương hiệu</TabsTrigger>
          <TabsTrigger value="promotions-roi">ROI Khuyến mãi</TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-2">
          {tab !== "timeline" && (
            <Input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              placeholder="Lọc nhanh từ khóa..."
              className="w-56"
            />
          )}
          {canExport && (
            <Button
              variant="outline"
              disabled={
                exporting || (tab === "timeline" && timelineRows.length === 0)
              }
              onClick={() => void handleExport()}
            >
              <DownloadSimple className="h-4 w-4" aria-hidden="true" />
              {exporting ? "Đang xuất..." : "Xuất CSV"}
            </Button>
          )}
        </div>
      </div>

      <TabsContent value="timeline" className="mt-0 space-y-4">
        {timelineRows.length > 0 && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Biểu đồ xu hướng doanh thu</CardTitle>
                <CardDescription>
                  Biến động doanh thu theo từng mốc thời gian trong kỳ đối soát
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={timelineRows}
                    margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="deepReportRevenueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-primary)"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-primary)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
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
                      tickFormatter={formatCompactVnd}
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
                        return name === "revenueMinor"
                          ? [formatCurrency(num), "Doanh thu"]
                          : [formatNumber(num), "Số đơn"];
                      }}
                      labelFormatter={(label) => `Mốc: ${String(label)}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenueMinor"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      fill="url(#deepReportRevenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        <DataView.Root
          maxHeight
          data={timelineRows}
          columns={timelineColumns}
          isLoading={timelineLoading}
          initialPageSize={20}
        >
          <DataView.Header
            title="Bảng tổng hợp theo mốc thời gian"
            description="Chi tiết doanh thu và số lượng đơn hàng theo từng mốc thời gian trong kỳ"
          />
          <DataView.Toolbar hideSearch />
          <DataView.Content emptyMessage="Không có dữ liệu trong kỳ." />
          <DataView.Pagination />
        </DataView.Root>
      </TabsContent>

      <TabsContent value="customers" className="mt-0">
        <DataView.Root
          maxHeight
          data={customersQuery.data?.items ?? []}
          columns={customerColumns}
          isLoading={customersQuery.isLoading}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={customersQuery.data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        >
          <DataView.Header
            title="Top khách hàng chi tiêu trong kỳ"
            description="Xếp hạng theo tổng chi tiêu hợp lệ"
          />
          <DataView.Toolbar hideSearch />
          <DataView.Content emptyMessage="Không có dữ liệu khách hàng." />
          <DataView.Pagination />
        </DataView.Root>
      </TabsContent>

      <TabsContent value="sales-by-category" className="mt-0">
        <DataView.Root
          maxHeight
          data={categorySalesQuery.data?.items ?? []}
          columns={categoryColumns}
          isLoading={categorySalesQuery.isLoading}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={categorySalesQuery.data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        >
          <DataView.Header
            title="Doanh số theo Danh mục"
            description="Tỷ trọng đóng góp theo từng nhóm ngành hàng"
          />
          <DataView.Toolbar hideSearch />
          <DataView.Content emptyMessage="Không có dữ liệu." />
          <DataView.Pagination />
        </DataView.Root>
      </TabsContent>

      <TabsContent value="sales-by-brand" className="mt-0">
        <DataView.Root
          maxHeight
          data={brandSalesQuery.data?.items ?? []}
          columns={brandColumns}
          isLoading={brandSalesQuery.isLoading}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={brandSalesQuery.data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        >
          <DataView.Header
            title="Doanh số theo Thương hiệu"
            description="Hiệu suất bán hàng theo từng thương hiệu"
          />
          <DataView.Toolbar hideSearch />
          <DataView.Content emptyMessage="Không có dữ liệu." />
          <DataView.Pagination />
        </DataView.Root>
      </TabsContent>

      <TabsContent value="promotions-roi" className="mt-0">
        <DataView.Root
          maxHeight
          data={promoRoiQuery.data?.items ?? []}
          columns={promoRoiColumns}
          isLoading={promoRoiQuery.isLoading}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={promoRoiQuery.data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        >
          <DataView.Header
            title="Hiệu quả chương trình Khuyến mãi (ROI)"
            description="So sánh tổng tiền chiết khấu với doanh thu mang lại"
          />
          <DataView.Toolbar hideSearch />
          <DataView.Content emptyMessage="Không có dữ liệu." />
          <DataView.Pagination />
        </DataView.Root>
      </TabsContent>
    </Tabs>
  );
}
