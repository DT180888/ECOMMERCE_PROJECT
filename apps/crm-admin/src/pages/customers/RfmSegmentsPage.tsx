import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowClockwise, DownloadSimple } from "@phosphor-icons/react";
import { rfmApi } from "@/features/customers";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/lib/toast";

export function RfmSegmentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedSegment, setSelectedSegment] =
    React.useState<string>("Champions");

  const segmentsQuery = useQuery({
    queryKey: ["crm", "rfm-segments"],
    queryFn: () => rfmApi.getSegments(),
  });

  const segmentUsersQuery = useQuery({
    queryKey: ["crm", "rfm-users", selectedSegment],
    queryFn: () =>
      rfmApi.getSegmentUsers(selectedSegment, { page: 1, pageSize: 20 }),
    enabled: Boolean(selectedSegment),
  });

  const calcMutation = useMutation({
    mutationFn: () => rfmApi.calculateNow(),
    onSuccess: (msg) => {
      toast(typeof msg === "string" ? msg : "Đã tính lại phân cụm RFM");
      void queryClient.invalidateQueries({ queryKey: ["crm", "rfm-segments"] });
      void queryClient.invalidateQueries({ queryKey: ["crm", "rfm-users"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Tính RFM thất bại", "error"),
  });

  const segments = segmentsQuery.data ?? [];
  const isRiskKey = (key: string) =>
    key === "AtRisk" || key === "Lost" || key === "Hibernating" || key === "CantLose";
  const riskSegments = segments.filter((s) => isRiskKey(s.key));
  const growthSegments = segments.filter((s) => !isRiskKey(s.key));
  const activeSeg = segments.find((s) => s.key === selectedSegment);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân cụm khách hàng (RFM 8 nhóm)"
        description="Phân tích Recency · Frequency · Monetary trực tiếp từ ECommerce_BE."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void rfmApi.exportCsv(selectedSegment)}
            >
              <DownloadSimple className="h-4 w-4" aria-hidden="true" />
              Xuất CSV ({selectedSegment})
            </Button>
            <Button
              variant="cta"
              disabled={calcMutation.isPending}
              onClick={() => calcMutation.mutate()}
            >
              <ArrowClockwise className="h-4 w-4" aria-hidden="true" />
              {calcMutation.isPending ? "Đang tính..." : "Tính lại RFM ngay"}
            </Button>
          </div>
        }
      />

      {/* Mobile (<640px): Distribution Bar + Grouped Select */}
      {segments.length > 0 && (
        <div className="space-y-2 sm:hidden">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-pill bg-surface-subtle"
            role="group"
            aria-label="Tỉ trọng các phân khúc RFM"
          >
            {segments
              .filter((seg) => seg.percentage > 0)
              .map((seg) => {
                const active = selectedSegment === seg.key;
                const isRisk = isRiskKey(seg.key);
                return (
                  <button
                    key={seg.key}
                    type="button"
                    onClick={() => setSelectedSegment(seg.key)}
                    title={`${seg.name}: ${Math.round(seg.percentage)}%`}
                    aria-label={`${seg.name} (${Math.round(seg.percentage)}%)`}
                    style={{ width: `${seg.percentage}%` }}
                    className={`h-full transition-opacity cursor-pointer ${
                      isRisk ? "bg-danger" : "bg-primary"
                    } ${active ? "opacity-100" : "opacity-35 hover:opacity-70"}`}
                  />
                );
              })}
          </div>

          <Select value={selectedSegment} onValueChange={setSelectedSegment}>
            <SelectTrigger aria-label="Chọn phân khúc RFM" className="w-full">
              <SelectValue placeholder="Chọn phân khúc RFM" />
            </SelectTrigger>
            <SelectContent>
              {growthSegments.length > 0 && (
                <SelectGroup>
                  <SelectLabel>Tăng trưởng & Trung thành</SelectLabel>
                  {growthSegments.map((seg) => (
                    <SelectItem key={seg.key} value={seg.key}>
                      {seg.name} · {seg.customerCount} khách ({Math.round(seg.percentage)}%)
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
              {riskSegments.length > 0 && (
                <SelectGroup>
                  <SelectLabel>Cần giữ chân & Rủi ro</SelectLabel>
                  {riskSegments.map((seg) => (
                    <SelectItem key={seg.key} value={seg.key}>
                      {seg.name} · {seg.customerCount} khách ({Math.round(seg.percentage)}%)
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Tablet & Desktop (>=640px): Compact Segment Selector Grid */}
      <div className="hidden sm:grid sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-[repeat(auto-fit,minmax(175px,1fr))]">
        {segments.map((seg) => {
          const active = selectedSegment === seg.key;
          const isRisk = isRiskKey(seg.key);
          return (
            <button
              key={seg.key}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedSegment(seg.key)}
              className={`flex h-full w-full flex-col justify-between rounded-lg border p-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                active
                  ? "border-primary bg-primary-soft/35 ring-1 ring-primary"
                  : "border-border bg-surface hover:bg-surface-hover/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-xs font-medium text-foreground-muted">
                  {seg.name}
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-pill px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                    isRisk
                      ? "bg-danger-bg text-danger"
                      : "bg-success-bg text-success"
                  }`}
                >
                  {Math.round(seg.percentage)}%
                </span>
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {seg.customerCount} khách
              </div>
              <div className="mt-0.5 truncate text-[11px] text-foreground-subtle tabular-nums">
                TB {formatCurrency(seg.averageSpendMinor)}
              </div>
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              Khách hàng trong cụm {activeSeg?.name ?? selectedSegment}
            </CardTitle>
            <CardDescription>
              {activeSeg
                ? `${activeSeg.description} · TB ${activeSeg.averageOrders} đơn · ${Math.round(activeSeg.percentage)}% tổng khách`
                : "Nhấn vào từng khách để mở hồ sơ Customer 360°"}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-2">
          {/* Mobile (<640px): Card List (no horizontal scroll) */}
          <div className="space-y-2 sm:hidden">
            {(segmentUsersQuery.data?.items ?? []).length === 0 ? (
              <div className="py-8 text-center text-sm text-foreground-subtle">
                {segmentUsersQuery.isLoading
                  ? "Đang tải..."
                  : "Không có khách trong cụm này."}
              </div>
            ) : (
              (segmentUsersQuery.data?.items ?? []).map((u) => (
                <button
                  key={u.userId}
                  type="button"
                  onClick={() => navigate(`/customers/list/${u.userId}`)}
                  className="w-full rounded-md border border-border bg-surface p-3 text-left transition-colors hover:bg-surface-hover/50 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {u.fullName ?? "Khách hàng"}
                      </div>
                      <div className="truncate text-xs text-foreground-subtle">
                        {u.email ?? u.phone ?? u.userId}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-pill bg-primary-soft px-2 py-0.5 font-mono text-xs font-semibold text-primary-ink">
                      {u.rScore}-{u.fScore}-{u.mScore}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-muted tabular-nums">
                    <span>Chưa mua: {u.recencyDays} ngày</span>
                    <span>·</span>
                    <span>{u.orderCount} đơn</span>
                    <span>·</span>
                    <span className="font-mono font-medium text-foreground">
                      {formatCurrency(u.totalSpendMinor)}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Tablet & Desktop (>=640px): Table */}
          <div className="hidden sm:block">
            <Table className="rounded-none border-0">
            <TableHeader>
              <TableRow className="hover:bg-surface-subtle">
                <TableHead>Khách hàng</TableHead>
                <TableHead>Điểm R-F-M</TableHead>
                <TableHead>Chưa mua</TableHead>
                <TableHead>Số đơn</TableHead>
                <TableHead>Chi tiêu 12T</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(segmentUsersQuery.data?.items ?? []).length === 0 ? (
                <TableRow className="hover:bg-surface">
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-foreground-subtle"
                  >
                    {segmentUsersQuery.isLoading
                      ? "Đang tải..."
                      : "Không có khách trong cụm này."}
                  </TableCell>
                </TableRow>
              ) : (
                (segmentUsersQuery.data?.items ?? []).map((u) => (
                  <TableRow
                    key={u.userId}
                    onClick={() => navigate(`/customers/list/${u.userId}`)}
                    className="cursor-pointer"
                  >
                    <TableCell>
                      <div className="font-medium">
                        {u.fullName ?? "Khách hàng"}
                      </div>
                      <div className="text-xs text-foreground-subtle">
                        {u.email ?? u.phone ?? u.userId}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-primary-ink">
                      {u.rScore} - {u.fScore} - {u.mScore}
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {u.recencyDays} ngày
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {u.orderCount}
                    </TableCell>
                    <TableCell className="font-mono font-medium tabular-nums">
                      {formatCurrency(u.totalSpendMinor)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
