import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowClockwise, Broom, Plus } from "@phosphor-icons/react";
import {
  CreateDraftOrderDialog,
  ORDER_STATUS_META,
  SHIPPING_CARRIER_META,
  ordersApi,
  type AdminOrderListItem,
} from "@/features/orders";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";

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
        carrier: getParam("carrier"),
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
        carrier: getParam("carrier"),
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
      toast("Đã dọn các đơn chờ thanh toán hết hạn", "success");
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
            key: "orderNumber",
            placeholder: "Tìm mã đơn...",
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
            key: "customerName",
            placeholder: "Tìm tên khách...",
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
            minKey: "minTotal",
            maxKey: "maxTotal",
            minPlaceholder: "Từ ₫",
            maxPlaceholder: "Đến ₫",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalMinor ?? 0)}
          </span>
        ),
      },
      {
        accessorKey: "shippingCarrier",
        header: "Giao nhận",
        meta: {
          filter: {
            type: "select",
            key: "carrier",
            placeholder: "Tất cả hình thức",
            options: [
              { label: "Hỏa tốc 30-60p", value: "SIMULATED_EXPRESS" },
              { label: "Nhận tại quầy", value: "STORE_PICKUP" },
              { label: "Tiêu chuẩn", value: "STANDARD" },
            ],
          },
        },
        cell: ({ row }) => {
          const code = row.original.shippingCarrier ?? "STANDARD";
          const meta = SHIPPING_CARRIER_META[code] ?? {
            label: code,
            tone: "neutral" as const,
          };
          return <Badge variant={meta.tone}>{meta.label}</Badge>;
        },
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "multi-select",
            key: "statuses",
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
            fromKey: "createdFrom",
            toKey: "createdTo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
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

      <DataView.Root
        fillHeight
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
      >
        <DataView.Toolbar searchPlaceholder="Tìm mã đơn, email, tên khách..." />
        <DataView.FilterChips />
        <DataView.Content<AdminOrderListItem>
          onRowClick={(row) => navigate(`/orders/list/${row.orderId}`)}
        />
        <DataView.Pagination />
      </DataView.Root>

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
