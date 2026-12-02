import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowClockwise, Broom, Plus } from "@phosphor-icons/react";
import {
  ORDER_STATUS_META,
  ordersApi,
  type AdminOrderListItem,
} from "@/services/ordersApi";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { CreateDraftOrderDialog } from "@/components/orders/CreateDraftOrderDialog";

export function OrdersListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreateOrder = hasPermission(PERMISSIONS.Orders.Create);

  const {
    searchParams,
    setSearchParams,
    page,
    pageSize,
    sortBy,
    sortDir,
    sorting,
    searchValue,
    setSearchValue,
    filterValues,
    setFilters,
    resetFilters,
    onPageChange,
    onPageSizeChange,
    onSortingChange,
    getParam,
    getNumberParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
    defaultSort: { sortBy: "createdAt", sortDir: "desc" },
  });

  const [createOpen, setCreateOpen] = React.useState(false);

  React.useEffect(() => {
    setCreateOpen(searchParams.get("create") === "1");
  }, [searchParams]);

  const listQuery = useQuery({
    queryKey: [
      "admin-orders",
      {
        keyword: searchValue,
        orderNumber: getParam("orderNumber"),
        customerName: getParam("customerName"),
        email: getParam("email"),
        statuses:
          getParam("statuses") ||
          (getParam("status") ? String(getParam("status")) : undefined),
        minTotal: getNumberParam("minTotal"),
        maxTotal: getNumberParam("maxTotal"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        page,
        pageSize,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      ordersApi.list({
        keyword: searchValue.trim() || undefined,
        orderNumber: getParam("orderNumber"),
        customerName: getParam("customerName"),
        email: getParam("email"),
        statuses:
          getParam("statuses") ||
          (getParam("status") ? String(getParam("status")) : undefined),
        minTotal: getNumberParam("minTotal"),
        maxTotal: getNumberParam("maxTotal"),
        createdFrom: getParam("createdFrom")
          ? `${getParam("createdFrom")}T00:00:00Z`
          : undefined,
        createdTo: getParam("createdTo")
          ? `${getParam("createdTo")}T23:59:59Z`
          : undefined,
        page,
        size: pageSize,
        sortBy: sortBy ?? "createdAt",
        sortDir: (sortDir as "asc" | "desc") ?? "desc",
      }),
  });

  const cleanupMutation = useMutation({
    mutationFn: () => ordersApi.cleanupExpiredAwaitingPayment(),
    onSuccess: () => {
      toast("Đã dọn các đơn chờ thanh toán hết hạn");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (err) => {
      toast(err instanceof Error ? err.message : "Thao tác thất bại", "error");
    },
  });

  const columns = React.useMemo<ColumnDef<AdminOrderListItem, unknown>[]>(
    () => [
      {
        accessorKey: "orderNumber",
        header: "Mã đơn",
        meta: {
          filter: {
            type: "text",
            paramKey: "orderNumber",
            label: "Mã đơn",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-primary-ink">
            {row.original.orderNumber}
          </span>
        ),
      },
      {
        accessorKey: "customerName",
        header: "Khách hàng",
        meta: {
          filter: {
            type: "text",
            paramKey: "customerName",
            label: "Khách hàng",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium">
              {row.original.customerName ?? "Khách vãng lai"}
            </div>
            <div className="text-xs text-foreground-subtle">
              {row.original.email ?? "—"}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "itemCount",
        header: "SL SP",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.itemCount}
          </span>
        ),
      },
      {
        accessorKey: "totalMinor",
        header: "Tổng thanh toán",
        meta: {
          filter: {
            type: "number-range",
            minParamKey: "minTotal",
            maxParamKey: "maxTotal",
            label: "Tổng tiền",
            unit: "₫",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalMinor ?? 0)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "multi-select",
            paramKey: "statuses",
            label: "Trạng thái",
            options: Object.entries(ORDER_STATUS_META).map(([code, meta]) => ({
              label: meta.label,
              value: code,
            })),
          },
        },
        cell: ({ row }) => {
          const meta = ORDER_STATUS_META[row.original.status] ?? {
            label: `Status ${row.original.status}`,
            tone: "neutral" as const,
          };
          return (
            <Badge dot variant={meta.tone}>
              {meta.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        meta: {
          filter: {
            type: "date-range",
            fromParamKey: "createdFrom",
            toParamKey: "createdTo",
            label: "Ngày tạo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý đơn hàng"
        description="Danh sách đơn hàng trực tiếp từ ECommerce_API, cập nhật trạng thái & mã vận đơn."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => cleanupMutation.mutate()}
              disabled={cleanupMutation.isPending}
            >
              <Broom className="h-4 w-4" aria-hidden="true" />
              Dọn đơn hết hạn
            </Button>
            <Button variant="outline" onClick={() => void listQuery.refetch()}>
              <ArrowClockwise className="h-4 w-4" aria-hidden="true" />
              Làm mới
            </Button>
            {canCreateOrder && (
              <Button
                variant="cta"
                onClick={() => {
                  setCreateOpen(true);
                  setSearchParams(
                    (prev) => {
                      const next = new URLSearchParams(prev);
                      next.set("create", "1");
                      return next;
                    },
                    { replace: true },
                  );
                }}
              >
                <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                Tạo đơn hàng
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        data={listQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={listQuery.data?.total ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        manualSorting
        sorting={sorting}
        onSortingChange={onSortingChange}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterValues={filterValues}
        onFilterChange={setFilters}
        onResetFilters={resetFilters}
        isLoading={listQuery.isLoading}
        searchPlaceholder="Tìm mã đơn, email, tên khách..."
        onRowClick={(row) => navigate(`/orders/list/${row.orderId}`)}
      />

      <CreateDraftOrderDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) {
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                next.delete("create");
                return next;
              },
              { replace: true },
            );
          }
        }}
      />
    </div>
  );
}
