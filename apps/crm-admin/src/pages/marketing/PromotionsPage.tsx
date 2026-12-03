import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "@phosphor-icons/react";
import {
  GenerateCouponsDialog,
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
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function PromotionsPage() {
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Promotions.Create);
  const canEdit = hasPermission(PERMISSIONS.Promotions.Edit);
  const canDelete = hasPermission(PERMISSIONS.Promotions.Delete);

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
  const [inspectPromo, setInspectPromo] = React.useState<PromotionDto | null>(
    null,
  );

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

  const openEdit = async (p: PromotionDto) => {
    let full = p;
    try {
      full = await marketingApi.getPromotion(p.promotionId);
    } catch {
      // Fallback to list row if detail lookup fails
    }
    setEditing(full);
    setFormOpen(true);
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
            paramKey: "code",
            label: "Mã Code",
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
            paramKey: "name",
            label: "Tên chương trình",
          },
        },
      },
      {
        accessorKey: "type",
        header: "Mức giảm",
        meta: {
          filter: {
            type: "select",
            paramKey: "type",
            label: "Loại ưu đãi",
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
            {row.original.redemptionsCount} / {row.original.maxRedemptions ?? "∞"}
          </span>
        ),
      },
      {
        accessorKey: "endsAt",
        header: "Hết hạn",
        meta: {
          filter: {
            type: "date-range",
            fromParamKey: "endsFrom",
            toParamKey: "endsTo",
            label: "Hạn dùng",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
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
            paramKey: "isActive",
            label: "Trạng thái",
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
    <div className="space-y-5">
      <PageHeader
        title="Chương trình khuyến mãi"
        description="Quản lý mã giảm giá, hạn mức sử dụng và sinh mã coupon từ ECommerce_BE."
        actions={
          canCreate ? (
            <Button variant="cta" onClick={openCreate}>
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Tạo khuyến mãi
            </Button>
          ) : undefined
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
        searchPlaceholder="Tìm mã hoặc tên chương trình..."
        onRowClick={(row) => setInspectPromo(row)}
      />

      <GenerateCouponsDialog
        promotion={inspectPromo}
        onClose={() => setInspectPromo(null)}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
        onEdit={openEdit}
      />

      <PromotionFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        editing={editing}
      />
    </div>
  );
}
