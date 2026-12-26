import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowsClockwise,
  DownloadSimple,
  Users,
} from "@phosphor-icons/react";
import { rfmApi, type RfmSegmentUserDto } from "@/features/customers";
import { useAuthStore } from "@/features/auth";
import { PERMISSIONS } from "@/app/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KpiGridSkeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/cn";

export function RfmSegmentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCalculate = hasPermission(PERMISSIONS.Crm.ManageSegments);

  const [selectedKey, setSelectedKey] = React.useState<string>("");
  const [keyword, setKeyword] = React.useState("");
  const [debouncedKeyword, setDebouncedKeyword] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const [exporting, setExporting] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedKeyword(keyword);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [keyword]);

  const segmentsQuery = useQuery({
    queryKey: ["crm", "rfm-segments"],
    queryFn: () => rfmApi.getSegments(),
  });

  React.useEffect(() => {
    if (!selectedKey && segmentsQuery.data && segmentsQuery.data.length > 0) {
      setSelectedKey(segmentsQuery.data[0].key);
    }
  }, [selectedKey, segmentsQuery.data]);

  const usersQuery = useQuery({
    queryKey: ["crm", "rfm-segment-users", selectedKey, debouncedKeyword, page, pageSize],
    queryFn: () =>
      rfmApi.getSegmentUsers(selectedKey, {
        keyword: debouncedKeyword || undefined,
        page,
        pageSize,
      }),
    enabled: Boolean(selectedKey),
  });

  const calculateMutation = useMutation({
    mutationFn: () => rfmApi.calculateNow(),
    onSuccess: (msg) => {
      toast.success(msg || "Đã tính toán lại phân khúc RFM");
      queryClient.invalidateQueries({ queryKey: ["crm", "rfm-segments"] });
      queryClient.invalidateQueries({ queryKey: ["crm", "rfm-segment-users"] });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể tính toán RFM",
      );
    },
  });

  const handleExport = async () => {
    if (!selectedKey) return;
    setExporting(true);
    try {
      await rfmApi.exportCsv(selectedKey);
      toast.success("Đã xuất tệp CSV phân khúc RFM");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Không thể xuất CSV");
    } finally {
      setExporting(false);
    }
  };

  const segments = segmentsQuery.data ?? [];
  const activeSegment = segments.find((s) => s.key === selectedKey);
  const users = usersQuery.data?.items ?? [];
  const totalUsers = usersQuery.data?.total ?? 0;

  const columns = React.useMemo<ColumnDef<RfmSegmentUserDto, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Khách hàng",
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div>
              <Link
                to={`/customers/list/${u.userId}`}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-foreground hover:text-primary-ink hover:underline"
              >
                {u.fullName || "(Chưa cập nhật)"}
              </Link>
              <div className="text-xs text-foreground-subtle">
                {u.email || u.phone || "—"}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "rScore",
        header: "Điểm RFM",
        cell: ({ row }) => (
          <Badge variant="primary" className="font-mono">
            {row.original.rScore}-{row.original.fScore}-{row.original.mScore}
          </Badge>
        ),
      },
      {
        accessorKey: "recencyDays",
        header: () => <div className="text-right">Gần nhất (ngày)</div>,
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            {row.original.recencyDays} ngày
          </div>
        ),
      },
      {
        accessorKey: "orderCount",
        header: () => <div className="text-right">Số đơn</div>,
        cell: ({ row }) => (
          <div className="text-right tabular-nums">
            {formatNumber(row.original.orderCount)}
          </div>
        ),
      },
      {
        accessorKey: "totalSpendMinor",
        header: () => <div className="text-right">Tổng chi tiêu</div>,
        cell: ({ row }) => (
          <div className="text-right font-semibold tabular-nums">
            {formatCurrency(row.original.totalSpendMinor)}
          </div>
        ),
      },
      {
        accessorKey: "lastOrderDate",
        header: "Đơn cuối",
        cell: ({ row }) => (
          <span className="text-xs text-foreground-subtle">
            {formatDate(row.original.lastOrderDate)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phân khúc khách hàng RFM"
        description="Phân tích Recency (Mới mua) • Frequency (Tần suất) • Monetary (Chi tiêu)"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {selectedKey && (
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={exporting}
              >
                <DownloadSimple className="h-4 w-4" />
                {exporting ? "Đang xuất..." : "Xuất CSV"}
              </Button>
            )}
            {canCalculate && (
              <Button
                variant="primary"
                onClick={() => calculateMutation.mutate()}
                disabled={calculateMutation.isPending}
              >
                <ArrowsClockwise
                  className={cn(
                    "h-4 w-4",
                    calculateMutation.isPending && "animate-spin",
                  )}
                />
                {calculateMutation.isPending
                  ? "Đang tính toán..."
                  : "Tính toán lại RFM"}
              </Button>
            )}
          </div>
        }
      />

      {segmentsQuery.isLoading ? (
        <KpiGridSkeleton count={4} />
      ) : (
        <>
          <div className="hidden grid-cols-2 gap-3 lg:grid lg:grid-cols-4">
            {segments.map((seg) => {
              const active = seg.key === selectedKey;
              return (
                <button
                  key={seg.key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(seg.key);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-xl p-4 text-left transition-all",
                    active
                      ? "bg-primary-soft ring-2 ring-primary"
                      : "bg-surface shadow-card hover:bg-surface-hover",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.colorHex }}
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {seg.name}
                      </span>
                    </div>
                    <Badge variant={active ? "primary" : "neutral"}>
                      {seg.percentage.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="mt-2.5 text-2xl font-bold tabular-nums text-foreground">
                    {formatNumber(seg.customerCount)}
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs text-foreground-subtle">
                    TB chi tiêu: {formatCurrency(seg.averageSpendMinor)}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 lg:hidden">
            {segments.length > 0 && (
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-subtle">
                {segments.map((seg) => (
                  <div
                    key={seg.key}
                    style={{
                      width: `${Math.max(seg.percentage, 2)}%`,
                      backgroundColor: seg.colorHex,
                    }}
                    title={`${seg.name}: ${seg.customerCount}`}
                  />
                ))}
              </div>
            )}
            <Select
              value={selectedKey}
              onValueChange={(v) => {
                setSelectedKey(v);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn phân khúc RFM..." />
              </SelectTrigger>
              <SelectContent>
                {segments.map((seg) => (
                  <SelectItem key={seg.key} value={seg.key}>
                    {seg.name} ({formatNumber(seg.customerCount)} •{" "}
                    {seg.percentage.toFixed(1)}%)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {activeSegment && (
        <DataView.Root<RfmSegmentUserDto>
          maxHeight
          data={users}
          columns={columns}
          isLoading={usersQuery.isLoading}
          searchValue={keyword}
          onSearchChange={setKeyword}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={totalUsers}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        >
          <DataView.Header
            title={
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary-ink" />
                <span>
                  {activeSegment.name} ({formatNumber(totalUsers)})
                </span>
              </span>
            }
            description={`${activeSegment.description} • Trung bình ${activeSegment.averageOrders.toFixed(1)} đơn/khách`}
          />
          <DataView.Toolbar searchPlaceholder="Tìm tên, email, SĐT..." />
          <DataView.Content<RfmSegmentUserDto>
            emptyMessage="Không có khách hàng nào trong phân khúc này."
            onRowClick={(u) => navigate(`/customers/list/${u.userId}`)}
            renderCard={(u) => (
              <div className="rounded-xl bg-surface-subtle p-3.5 transition-colors hover:bg-surface-hover">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-foreground">
                      {u.fullName || "(Chưa cập nhật)"}
                    </div>
                    <div className="text-xs text-foreground-subtle">
                      {u.email || u.phone || "—"}
                    </div>
                  </div>
                  <Badge variant="primary" className="font-mono">
                    {u.rScore}-{u.fScore}-{u.mScore}
                  </Badge>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-foreground-muted">
                  <span>{formatNumber(u.orderCount)} đơn</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(u.totalSpendMinor)}
                  </span>
                </div>
              </div>
            )}
          />
          <DataView.Pagination />
        </DataView.Root>
      )}
    </div>
  );
}
