import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { catalogApi, inventoryApi, type AdminSkuDto } from "@/features/catalog";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const [batchCode, setBatchCode] = React.useState("");
  const [batchQty, setBatchQty] = React.useState("20");
  const [batchExpiry, setBatchExpiry] = React.useState("");
  const [batchCost, setBatchCost] = React.useState("0");

  const batchesQuery = useQuery({
    queryKey: ["sku-batches", selectedSku?.skuId],
    queryFn: () => inventoryApi.getSkuBatches(selectedSku!.skuId),
    enabled: Boolean(selectedSku?.skuId),
  });

  const createBatchMutation = useMutation({
    mutationFn: () =>
      inventoryApi.createBatch({
        skuId: selectedSku!.skuId,
        batchCode: batchCode.trim(),
        expiryDate: new Date(batchExpiry).toISOString(),
        quantity: Math.max(1, Number(batchQty) || 1),
        costMinor: Math.max(0, Number(batchCost) || 0),
      }),
    onSuccess: (res) => {
      toast(`Đã nhập lô ${batchCode.trim()} (+${batchQty} SP)`, "success");
      setBatchCode("");
      setOnHand(String(res.totalQuantityOnHand));
      void queryClient.invalidateQueries({ queryKey: ["sku-batches", selectedSku?.skuId] });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
      void queryClient.invalidateQueries({ queryKey: ["inventory", "expiring-batches"] });
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Nhập lô hàng thất bại",
        "error",
      );
    },
  });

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
      toast(`Đã cập nhật tồn kho SKU ${selectedSku?.skuCode}`, "success");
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
      toast(`Đã cập nhật hàng loạt ${selectedSkuIds.length} SKU`, "success");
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
      toast("Đã cập nhật trạng thái SKU hàng loạt", "success");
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
            key: "skuCode",
            placeholder: "Tìm mã SKU...",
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
            key: "productName",
            placeholder: "Tìm tên sản phẩm...",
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
            minKey: "minPrice",
            maxKey: "maxPrice",
            minPlaceholder: "Từ ₫",
            maxPlaceholder: "Đến ₫",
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
            minKey: "minStock",
            maxKey: "maxStock",
            minPlaceholder: "Từ",
            maxPlaceholder: "Đến",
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
            key: "isActive",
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
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        title="Quản lý SKU & Tồn kho"
        description="Theo dõi tồn thực tế, hàng đang giữ (Reserved), khả dụng và cập nhật hàng loạt."
      />

      <DataView.Root
        fillHeight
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
      >
        <DataView.Toolbar searchPlaceholder="Tìm theo mã SKU...">
          {canEdit && selectedSkuIds.length > 0 && (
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
          )}
        </DataView.Toolbar>
        <DataView.FilterChips />
        <DataView.Content<AdminSkuDto>
          onRowClick={(row) => setSelectedSku(row)}
        />
        <DataView.Pagination />
      </DataView.Root>

      <Drawer
        open={Boolean(selectedSku)}
        onOpenChange={(open) => {
          if (!open) setSelectedSku(null);
        }}
        title={selectedSku ? `Tồn kho SKU: ${selectedSku.skuCode}` : ""}
        subtitle={selectedSku?.productName}
      >
        {selectedSku && (
          <>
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
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-surface-subtle p-3.5 text-center">
              <div>
                <div className="text-xs text-foreground-subtle">Tồn thực tế</div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums">
                  {onHandNum}
                </div>
              </div>
              <div>
                <div className="text-xs text-foreground-subtle">Đang giữ</div>
                <div className="mt-1 font-mono text-base font-bold text-warning tabular-nums">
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

            <div className="space-y-1.5">
              <Label>Số lượng tồn thực (QuantityOnHand)</Label>
              <Input
                type="number"
                min={0}
                value={onHand}
                onChange={(e) => setOnHand(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Số lượng đang giữ (QuantityReserved)</Label>
              <Input
                type="number"
                min={0}
                value={reserved}
                onChange={(e) => setReserved(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Ngưỡng cảnh báo nhập hàng (ReorderPoint)</Label>
              <Input
                type="number"
                min={0}
                value={reorderPoint}
                onChange={(e) => setReorderPoint(e.target.value)}
                className="font-mono"
              />
            </div>

            {onHandNum < reservedNum && (
              <p className="rounded-xl bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger">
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
                {updateInventoryMutation.isPending
                  ? "Đang lưu..."
                  : "Lưu tồn kho"}
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-border/60 pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">
                Lô hàng & Hạn sử dụng (FEFO)
              </h4>
              <Badge variant="neutral">
                {batchesQuery.data?.length ?? 0} lô
              </Badge>
            </div>

            {batchesQuery.isLoading ? (
              <p className="text-xs text-foreground-subtle">Đang tải danh sách lô...</p>
            ) : (batchesQuery.data?.length ?? 0) === 0 ? (
              <p className="rounded-lg bg-surface-subtle px-3 py-2 text-xs text-foreground-subtle">
                Chưa có lô hàng nào được ghi nhận cho SKU này.
              </p>
            ) : (
              <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                {(batchesQuery.data ?? []).map((b) => (
                  <div
                    key={b.batchId}
                    className="flex items-center justify-between rounded-lg bg-surface-subtle px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-mono font-medium text-foreground">
                        {b.batchCode}
                      </div>
                      <div className="text-[11px] text-foreground-subtle">
                        HSD: {new Date(b.expiryDate).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={
                          b.isExpired
                            ? "danger"
                            : b.daysRemaining <= 30
                              ? "warning"
                              : "success"
                        }
                      >
                        {b.isExpired ? "Hết hạn" : `Còn ${b.daysRemaining}d`}
                      </Badge>
                      <div className="mt-0.5 font-mono text-[11px] text-foreground-muted">
                        SL: {b.quantityOnHand}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!batchCode.trim() || !batchExpiry) {
                  toast("Vui lòng nhập mã lô và hạn sử dụng", "error");
                  return;
                }
                createBatchMutation.mutate();
              }}
              className="space-y-3 rounded-xl border border-border/60 p-3.5"
            >
              <div className="text-xs font-semibold text-foreground">
                Nhập lô hàng mới
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px]">Mã lô</Label>
                  <Input
                    placeholder="VD: LOT-202612-01"
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Số lượng nhập</Label>
                  <Input
                    type="number"
                    min={1}
                    value={batchQty}
                    onChange={(e) => setBatchQty(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Hạn sử dụng</Label>
                  <Input
                    type="date"
                    value={batchExpiry}
                    onChange={(e) => setBatchExpiry(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Giá vốn (VNĐ)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={batchCost}
                    onChange={(e) => setBatchCost(e.target.value)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="w-full text-xs"
                disabled={createBatchMutation.isPending}
              >
                {createBatchMutation.isPending
                  ? "Đang nhập lô..."
                  : "+ Nhập lô & Cộng tồn kho"}
              </Button>
            </form>
          </div>
          </>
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
            <div className="space-y-1.5">
              <Label>Kiểu cập nhật</Label>
              <Select value={bulkType} onValueChange={setBulkType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bulkMode === "price" ? (
                    <>
                      <SelectItem value="Set">Đặt giá cố định (VNĐ)</SelectItem>
                      <SelectItem value="AdjustAmount">
                        Cộng / trừ số tiền (VNĐ)
                      </SelectItem>
                      <SelectItem value="AdjustPercentage">
                        Tăng / giảm theo %
                      </SelectItem>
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
            <div className="space-y-1.5">
              <Label>Giá trị</Label>
              <Input
                type="number"
                required
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                className="font-mono"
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
