import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { DownloadSimple } from "@phosphor-icons/react";
import {
  reportsApi,
  type ReportExportType,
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/lib/toast";

type ReportTabKey =
  | "timeline"
  | "customers"
  | "sales-by-category"
  | "sales-by-brand"
  | "promotions-roi";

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
  const [exporting, setExporting] = React.useState(false);

  const customersQuery = useQuery({
    queryKey: ["reports", "customers", fromDate, toDate, keyword],
    queryFn: () =>
      reportsApi.getTopCustomers({ fromDate, toDate, keyword, page: 1, pageSize: 20 }),
    enabled: tab === "customers",
  });

  const categorySalesQuery = useQuery({
    queryKey: ["reports", "sales-by-category", fromDate, toDate, keyword],
    queryFn: () =>
      reportsApi.getSalesByCategory({ fromDate, toDate, keyword, page: 1, pageSize: 20 }),
    enabled: tab === "sales-by-category",
  });

  const brandSalesQuery = useQuery({
    queryKey: ["reports", "sales-by-brand", fromDate, toDate, keyword],
    queryFn: () =>
      reportsApi.getSalesByBrand({ fromDate, toDate, keyword, page: 1, pageSize: 20 }),
    enabled: tab === "sales-by-brand",
  });

  const promoRoiQuery = useQuery({
    queryKey: ["reports", "promotions-roi", fromDate, toDate, keyword],
    queryFn: () =>
      reportsApi.getPromotionsRoi({ fromDate, toDate, keyword, page: 1, pageSize: 20 }),
    enabled: tab === "promotions-roi",
  });

  const handleExport = async () => {
    if (tab === "timeline") return;
    setExporting(true);
    try {
      await reportsApi.exportCsv(tab as ReportExportType, fromDate, toDate, keyword);
      toast("Đã xuất file báo cáo CSV");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Xuất báo cáo thất bại", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg border border-border bg-surface p-1">
          {[
            { id: "timeline" as const, label: "Theo mốc thời gian" },
            { id: "customers" as const, label: "Khách hàng VIP" },
            { id: "sales-by-category" as const, label: "Theo danh mục" },
            { id: "sales-by-brand" as const, label: "Theo thương hiệu" },
            { id: "promotions-roi" as const, label: "ROI Khuyến mãi" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                tab === item.id
                  ? "bg-primary-soft text-primary-ink"
                  : "text-foreground-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab !== "timeline" && (
          <div className="flex items-center gap-2">
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Lọc nhanh từ khóa..."
              className="w-56"
            />
            {canExport && (
              <Button
                variant="outline"
                disabled={exporting}
                onClick={() => void handleExport()}
              >
                <DownloadSimple className="h-4 w-4" aria-hidden="true" />
                {exporting ? "Đang xuất..." : "Xuất CSV"}
              </Button>
            )}
          </div>
        )}
      </div>

      {tab === "timeline" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Bảng tổng hợp theo mốc thời gian</CardTitle>
              <CardDescription>
                Dữ liệu trực tiếp từ /api/v1/admin/stats/revenue-chart
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Mốc thời gian</TableHead>
                  <TableHead>Số đơn</TableHead>
                  <TableHead>Doanh thu</TableHead>
                  <TableHead>AOV ước tính</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timelineRows.length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell colSpan={4} className="h-24 text-center text-foreground-subtle">
                      {timelineLoading ? "Đang tải dữ liệu..." : "Không có dữ liệu trong kỳ."}
                    </TableCell>
                  </TableRow>
                ) : (
                  timelineRows.map((row) => (
                    <TableRow key={row.date}>
                      <TableCell className="font-mono font-medium">{row.date}</TableCell>
                      <TableCell className="font-mono tabular-nums">{row.ordersCount}</TableCell>
                      <TableCell className="font-mono tabular-nums font-medium">
                        {formatCurrency(row.revenueMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-foreground-muted">
                        {row.ordersCount > 0
                          ? formatCurrency(Math.round(row.revenueMinor / row.ordersCount))
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "customers" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top khách hàng chi tiêu trong kỳ</CardTitle>
              <CardDescription>Nguồn: /api/v1/admin/reports/customers</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Hạng</TableHead>
                  <TableHead>Số đơn</TableHead>
                  <TableHead>Chi tiêu kỳ</TableHead>
                  <TableHead>AOV</TableHead>
                  <TableHead>Đơn gần nhất</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(customersQuery.data?.items ?? []).length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell colSpan={6} className="h-24 text-center text-foreground-subtle">
                      {customersQuery.isLoading ? "Đang tải..." : "Không có dữ liệu khách hàng."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (customersQuery.data?.items ?? []).map((c) => (
                    <TableRow key={c.userId}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {c.fullName || c.email || "Khách hàng"}
                        </div>
                        <div className="text-xs text-foreground-subtle">{c.email}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="primary">{c.customerTier}</Badge>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">{c.periodOrdersCount}</TableCell>
                      <TableCell className="font-mono tabular-nums font-medium">
                        {formatCurrency(c.periodSpendMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-foreground-muted">
                        {formatCurrency(c.averageOrderValueMinor)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-foreground-muted">
                        {formatDate(c.lastOrderDate)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "sales-by-category" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Doanh số theo Danh mục</CardTitle>
              <CardDescription>Nguồn: /api/v1/admin/reports/sales-by-category</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Danh mục</TableHead>
                  <TableHead>Số đơn</TableHead>
                  <TableHead>SL bán</TableHead>
                  <TableHead>Doanh thu</TableHead>
                  <TableHead>Tỷ trọng</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(categorySalesQuery.data?.items ?? []).length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell colSpan={5} className="h-24 text-center text-foreground-subtle">
                      {categorySalesQuery.isLoading ? "Đang tải..." : "Không có dữ liệu."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (categorySalesQuery.data?.items ?? []).map((item) => (
                    <TableRow key={item.categoryId}>
                      <TableCell className="font-medium text-foreground">
                        {item.categoryName}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatNumber(item.totalOrdersCount)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatNumber(item.totalQuantitySold)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums font-medium">
                        {formatCurrency(item.totalRevenueMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-primary-ink">
                        {item.contributionPercentage.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "sales-by-brand" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Doanh số theo Thương hiệu</CardTitle>
              <CardDescription>Nguồn: /api/v1/admin/reports/sales-by-brand</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Thương hiệu</TableHead>
                  <TableHead>Số đơn</TableHead>
                  <TableHead>SL bán</TableHead>
                  <TableHead>Doanh thu</TableHead>
                  <TableHead>Tỷ trọng</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(brandSalesQuery.data?.items ?? []).length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell colSpan={5} className="h-24 text-center text-foreground-subtle">
                      {brandSalesQuery.isLoading ? "Đang tải..." : "Không có dữ liệu."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (brandSalesQuery.data?.items ?? []).map((item, idx) => (
                    <TableRow key={item.brandId ?? `no-brand-${idx}`}>
                      <TableCell className="font-medium text-foreground">
                        {item.brandName}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatNumber(item.totalOrdersCount)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatNumber(item.totalQuantitySold)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums font-medium">
                        {formatCurrency(item.totalRevenueMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-primary-ink">
                        {item.contributionPercentage.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "promotions-roi" && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Hiệu quả chương trình Khuyến mãi (ROI)</CardTitle>
              <CardDescription>Nguồn: /api/v1/admin/reports/promotions-roi</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table className="border-0 rounded-none">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Chương trình</TableHead>
                  <TableHead>Lượt dùng</TableHead>
                  <TableHead>Tổng giảm giá</TableHead>
                  <TableHead>Doanh thu mang lại</TableHead>
                  <TableHead>Đòn bẩy (ROI)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(promoRoiQuery.data?.items ?? []).length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell colSpan={5} className="h-24 text-center text-foreground-subtle">
                      {promoRoiQuery.isLoading ? "Đang tải..." : "Không có dữ liệu."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (promoRoiQuery.data?.items ?? []).map((item) => (
                    <TableRow key={item.promotionId}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {item.promotionName}
                        </div>
                        <div className="font-mono text-xs text-primary-ink">
                          {item.promotionCode}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatNumber(item.redemptionsCount)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-danger">
                        {formatCurrency(item.totalDiscountMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums font-medium">
                        {formatCurrency(item.drivenRevenueMinor)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-success font-semibold">
                        {item.revenueMultiplier.toFixed(2)}x
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
