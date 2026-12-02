import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { catalogApi, type AdminSkuDto } from "@/services/catalogApi";
import { inventoryApi } from "@/services/inventoryApi";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function SkusPage() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canEdit = hasPermission(PERMISSIONS.Products.Edit);

  const {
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
    searchKey: "skuCode",
  });

  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [selectedSku, setSelectedSku] = React.useState<AdminSkuDto | null>(null);
  const [onHand, setOnHand] = React.useState("0");
  const [reserved, setReserved] = React.useState("0");
  const [reorderPoint, setReorderPoint] = React.useState("5");

  const [bulkMode, setBulkMode] = React.useState<"price" | "stock" | null>(null);
  const [bulkType, setBulkType] = React.useState("Set");
  const [bulkValue, setBulkValue] = React.useState("0");

  const skusQuery = useQuery({
    queryKey: [
      "catalog",
      "skus",
      {
        page,
        pageSize,
        skuCode: getParam("skuCode") || searchValue,
        productName: getParam("productName"),
        isActive: getBoolParam("isActive"),
        minPrice: getNumberParam("minPrice"),
        maxPrice: getNumberParam("maxPrice"),
        minStock: getNumberParam("minStock"),
        maxStock: getNumberParam("maxStock"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      catalogApi.listSkus({
        page,
        size: pageSize,
        skuCode: (getParam("skuCode") || searchValue).trim() || undefined,
        productName: getParam("productName"),
        isActive: getBoolParam("isActive"),
        minPrice: getNumberParam("minPrice"),
        maxPrice: getNumberParam("maxPrice"),
        minStock: getNumberParam("minStock"),
        maxStock: getNumberParam("maxStock"),
        sortBy,
        sortDir,
      }),
  });

  const invQuery = useQuery({
    queryKey: ["inventory", selectedSku?.skuId],
    queryFn: () => inventoryApi.get(selectedSku!.skuId),
    enabled: selectedSku !== null,
  });

  React.useEffect(() => {
    if (invQuery.data) {
      setOnHand(String(invQuery.data.quantityOnHand));
      setReserved(String(invQuery.data.quantityReserved));
      setReorderPoint(String(invQuery.data.reorderPoint));
    } else if (selectedSku) {
      setOnHand(String(selectedSku.quantityOnHand));
      setReserved(String(selectedSku.quantityReserved));
      setReorderPoint("5");
    }
  }, [invQuery.data, selectedSku]);

  const updateInventoryMutation = useMutation({
    mutationFn: () =>
      inventoryApi.update(selectedSku!.skuId, {
        quantityOnHand: Math.max(0, Number(onHand) || 0),
        quantityReserved: Math.max(0, Number(reserved) || 0),
        reorderPoint: Math.max(0, Number(reorderPoint) || 0),
      }),
    onSuccess: () => {
      toast(`Đã cập nhật tồn kho SKU ${selectedSku?.skuCode}`);
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
      void queryClient.invalidateQueries({
        queryKey: ["inventory", selectedSku?.skuId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["stats", "low-stock-alerts"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật tồn kho thất bại",
        "error",
      ),
  });

  const selectedSkuIds = React.useMemo(
    () =>
      Object.entries(rowSelection)
        .filter(([, checked]) => checked)
        .map(([id]) => Number(id)),
    [rowSelection],
  );

  const bulkMutation = useMutation({
    mutationFn: async () => {
      const val = Number(bulkValue) || 0;
      if (bulkMode === "price") {
        await catalogApi.bulkUpdatePrice({
          skuIds: selectedSkuIds,
          updateType: bulkType as "Set" | "AdjustAmount" | "AdjustPercentage",
          value: val,
        });
      } else if (bulkMode === "stock") {
        await catalogApi.bulkUpdateStock({
          skuIds: selectedSkuIds,
          updateType: bulkType as "Set" | "Adjust",
          quantity: val,
        });
      }
    },
    onSuccess: () => {
      toast(`Đã cập nhật hàng loạt ${selectedSkuIds.length} SKU`);
      setBulkMode(null);
      setRowSelection({});
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
      void queryClient.invalidateQueries({
        queryKey: ["stats", "low-stock-alerts"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật hàng loạt thất bại",
        "error",
      ),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      catalogApi.bulkUpdateStatus({ skuIds: selectedSkuIds, isActive }),
    onSuccess: () => {
      toast("Đã cập nhật trạng thái SKU hàng loạt");
      setRowSelection({});
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
      void queryClient.invalidateQueries({
        queryKey: ["stats", "low-stock-alerts"],
      });
    },
  });

  const columns = React.useMemo<ColumnDef<AdminSkuDto, unknown>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Chọn tất cả SKU"
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Chọn ${row.original.skuCode}`}
            checked={row.getIsSelected()}
            onClick={(e) => e.stopPropagation()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
          />
        ),
      },
      {
        accessorKey: "skuCode",
        header: "Mã SKU",
        meta: {
          filter: {
            type: "text",
            paramKey: "skuCode",
            label: "Mã SKU",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary-ink">
            {row.original.skuCode}
          </span>
        ),
      },
      {
        accessorKey: "productName",
        header: "Sản phẩm",
        meta: {
          filter: {
            type: "text",
            paramKey: "productName",
            label: "Tên sản phẩm",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.productName}
            </div>
            {row.original.options.length > 0 && (
              <div className="text-xs text-foreground-subtle">
                {row.original.options
                  .map((o) => `${o.attributeName}: ${o.value}`)
                  .join(" · ")}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "priceMinor",
        header: "Đơn giá",
        meta: {
          filter: {
            type: "number-range",
            minParamKey: "minPrice",
            maxParamKey: "maxPrice",
            label: "Đơn giá",
            unit: "₫",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.priceMinor)}
          </span>
        ),
      },
      {
        id: "stock",
        header: "Tồn kho (Thực / Giữ / Khả dụng)",
        enableSorting: false,
        meta: {
          filter: {
            type: "number-range",
            minParamKey: "minStock",
            maxParamKey: "maxStock",
            label: "Tồn kho",
          },
        },
        cell: ({ row }) => {
          const low = row.original.available <= 5;
          return (
            <div className="font-mono text-xs tabular-nums">
              <span>{row.original.quantityOnHand}</span>
              {" / "}
              <span className="text-foreground-muted">
                {row.original.quantityReserved}
              </span>
              {" / "}
              <span
                className={
                  low ? "font-semibold text-danger" : "font-semibold text-success"
                }
              >
                {row.original.available}
              </span>
            </div>
          );
        },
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
              { label: "Đang tắt", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
            {row.original.isActive ? "Đang bật" : "Đang tắt"}
          </Badge>
        ),
      },
    ],
    [],
  );

  const onHandNum = Number(onHand) || 0;
  const reservedNum = Number(reserved) || 0;
  const availablePreview = onHandNum - reservedNum;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý SKU & Tồn kho"
        description="Theo dõi tồn thực tế, hàng đang giữ (Reserved), khả dụng và cập nhật hàng loạt."
      />

      <DataTable
        data={skusQuery.data?.items ?? []}
        columns={columns}
        getRowId={(r) => String(r.skuId)}
        enableRowSelection
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={skusQuery.data?.total ?? 0}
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
        isLoading={skusQuery.isLoading}
        searchPlaceholder="Tìm theo mã SKU..."
        onRowClick={(row) => setSelectedSku(row)}
        toolbarActions={
          canEdit && selectedSkuIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setBulkType("Set");
                  setBulkValue("0");
                  setBulkMode("price");
                }}
              >
                Sửa giá ({selectedSkuIds.length})
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setBulkType("Adjust");
                  setBulkValue("10");
                  setBulkMode("stock");
                }}
              >
                Nhập/xuất kho ({selectedSkuIds.length})
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => bulkStatusMutation.mutate(true)}
              >
                Bật
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => bulkStatusMutation.mutate(false)}
              >
                Tắt
              </Button>
            </div>
          ) : undefined
        }
      />

      <Drawer
        open={Boolean(selectedSku)}
        onOpenChange={(open) => {
          if (!open) setSelectedSku(null);
        }}
        title={selectedSku ? `Tồn kho SKU: ${selectedSku.skuCode}` : ""}
        subtitle={selectedSku?.productName}
      >
        {selectedSku && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (onHandNum < reservedNum) {
                toast(
                  "Số lượng tồn thực tế không thể nhỏ hơn số lượng đang giữ!",
                  "error",
                );
                return;
              }
              updateInventoryMutation.mutate();
            }}
            className="space-y-4 text-sm"
          >
            <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-surface-subtle p-3.5 text-center">
              <div>
                <div className="text-xs text-foreground-subtle">Tồn thực tế</div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums">
                  {onHandNum}
                </div>
              </div>
              <div>
                <div className="text-xs text-foreground-subtle">Đang giữ</div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums text-warning">
                  {reservedNum}
                </div>
              </div>
              <div>
                <div className="text-xs text-foreground-subtle">Khả dụng</div>
                <div
                  className={`mt-1 font-mono text-base font-bold tabular-nums ${
                    availablePreview < 0 ? "text-danger" : "text-success"
                  }`}
                >
                  {availablePreview}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Số lượng tồn thực (QuantityOnHand)
              </label>
              <Input
                type="number"
                min={0}
                value={onHand}
                onChange={(e) => setOnHand(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Số lượng đang giữ (QuantityReserved)
              </label>
              <Input
                type="number"
                min={0}
                value={reserved}
                onChange={(e) => setReserved(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Ngưỡng cảnh báo nhập hàng (ReorderPoint)
              </label>
              <Input
                type="number"
                min={0}
                value={reorderPoint}
                onChange={(e) => setReorderPoint(e.target.value)}
              />
            </div>

            {onHandNum < reservedNum && (
              <p className="rounded-sm border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger">
                Cảnh báo: Tồn thực tế nhỏ hơn lượng đang giữ cho đơn hàng.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelectedSku(null)}>
                Đóng
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={
                  updateInventoryMutation.isPending || onHandNum < reservedNum
                }
              >
                {updateInventoryMutation.isPending ? "Đang lưu..." : "Lưu tồn kho"}
              </Button>
            </div>
          </form>
        )}
      </Drawer>

      <Dialog
        open={bulkMode !== null}
        onOpenChange={(open) => {
          if (!open) setBulkMode(null);
        }}
      >
        <DialogContent
          title={
            bulkMode === "price"
              ? `Cập nhật giá cho ${selectedSkuIds.length} SKU`
              : `Cập nhật tồn kho cho ${selectedSkuIds.length} SKU`
          }
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              bulkMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-xs font-medium">
                Kiểu cập nhật
              </label>
              <Select value={bulkType} onValueChange={setBulkType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bulkMode === "price" ? (
                    <>
                      <SelectItem value="Set">Đặt giá cố định (VNĐ)</SelectItem>
                      <SelectItem value="AdjustAmount">Cộng / trừ số tiền (VNĐ)</SelectItem>
                      <SelectItem value="AdjustPercentage">Tăng / giảm theo %</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="Adjust">Cộng / trừ số lượng</SelectItem>
                      <SelectItem value="Set">Đặt cố định số lượng</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Giá trị</label>
              <Input
                type="number"
                required
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setBulkMode(null)}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={bulkMutation.isPending}
              >
                Áp dụng
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
