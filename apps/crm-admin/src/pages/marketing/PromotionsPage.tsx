import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "@phosphor-icons/react";
import {
  marketingApi,
  PROMOTION_TYPE_LABELS,
  PromotionFormDialog,
  type PromotionDto,
} from "@/features/marketing";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function PromotionsPage() {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Promotions.Create);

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
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "search",
  });

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PromotionDto | null>(null);

  React.useEffect(() => {
    if (searchParams.get("create") === "1") {
      setEditing(null);
      setFormOpen(true);
    }
  }, [searchParams]);

  const listQuery = useQuery({
    queryKey: [
      "marketing",
      "promotions",
      {
        page,
        pageSize,
        search: searchValue,
        code: getParam("code"),
        name: getParam("name"),
        type: getNumberParam("type"),
        isActive: getBoolParam("isActive"),
        endsFrom: getParam("endsFrom"),
        endsTo: getParam("endsTo"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      marketingApi.listPromotions({
        page,
        size: pageSize,
        search: searchValue.trim() || undefined,
        code: getParam("code"),
        name: getParam("name"),
        type: getNumberParam("type"),
        isActive: getBoolParam("isActive"),
        endsFrom: getParam("endsFrom"),
        endsTo: getParam("endsTo"),
        sortBy,
        sortDir,
      }),
  });

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("create", "1");
        return next;
      },
      { replace: true },
    );
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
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
  };

  const columns = React.useMemo<ColumnDef<PromotionDto, unknown>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Mã Code",
        meta: {
          filter: {
            type: "text",
            key: "code",
            placeholder: "Tìm mã Code...",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-primary-ink">
            {row.original.code || `PRM-${row.original.promotionId}`}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Chương trình",
        meta: {
          filter: {
            type: "text",
            key: "name",
            placeholder: "Tìm tên chương trình...",
          },
        },
      },
      {
        accessorKey: "type",
        header: "Mức giảm",
        meta: {
          filter: {
            type: "select",
            key: "type",
            options: Object.entries(PROMOTION_TYPE_LABELS).map(([k, label]) => ({
              label,
              value: k,
            })),
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {row.original.type === 0
              ? `${row.original.value}%`
              : formatCurrency(row.original.value)}
          </span>
        ),
      },
      {
        accessorKey: "redemptionsCount",
        header: "Lượt dùng",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.redemptionsCount} /{" "}
            {row.original.maxRedemptions ?? "∞"}
          </span>
        ),
      },
      {
        accessorKey: "endsAt",
        header: "Hết hạn",
        meta: {
          filter: {
            type: "date-range",
            fromKey: "endsFrom",
            toKey: "endsTo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-subtle">
            {row.original.endsAt
              ? formatDate(row.original.endsAt)
              : "Không giới hạn"}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            key: "isActive",
            options: [
              { label: "Đang bật", value: "true" },
              { label: "Tạm tắt", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
            {row.original.isActive ? "Đang bật" : "Tạm tắt"}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5 sm:flex sm:min-h-0 sm:flex-1 sm:flex-col">
      <PageHeader
        title="Chương trình khuyến mãi"
        description="Quản lý mã giảm giá, hạn mức sử dụng và sinh mã coupon — nhấn vào dòng để mở trang chi tiết."
        actions={
          canCreate ? (
            <Button variant="cta" onClick={openCreate}>
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Tạo khuyến mãi
            </Button>
          ) : undefined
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
        <DataView.Toolbar searchPlaceholder="Tìm mã hoặc tên chương trình..." />
        <DataView.FilterChips />
        <DataView.Content<PromotionDto>
          onRowClick={(row) =>
            navigate(`/marketing/promotions/${row.promotionId}`)
          }
        />
        <DataView.Pagination />
      </DataView.Root>

      <PromotionFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        editing={editing}
      />
    </div>
  );
}
