import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CheckCircle,
  Package,
  Plus,
  Prohibit,
  Truck,
} from "@phosphor-icons/react";
import {
  GoodsReceiptDialog,
  PO_STATUS_META,
  PURCHASE_ORDER_STATUS,
  PurchaseOrderFormDialog,
  SupplierFormDialog,
  procurementApi,
  procurementKeys,
  type PurchaseOrderSummaryDto,
  type SupplierDto,
} from "@/features/procurement";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { cn } from "@/lib/cn";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ProcurementTab = "purchase-orders" | "suppliers";

const PO_STATUS_FILTERS: Array<{ value: number | undefined; label: string }> = [
  { value: undefined, label: "Tất cả" },
  { value: PURCHASE_ORDER_STATUS.Draft, label: "Bản nháp" },
  { value: PURCHASE_ORDER_STATUS.Ordered, label: "Đã đặt hàng" },
  { value: PURCHASE_ORDER_STATUS.PartiallyReceived, label: "Nhận một phần" },
  { value: PURCHASE_ORDER_STATUS.Received, label: "Đã nhập đủ" },
  { value: PURCHASE_ORDER_STATUS.Cancelled, label: "Đã hủy" },
];

export function ProcurementPage() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canEdit = hasPermission(PERMISSIONS.Products.Edit);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const activeTab: ProcurementTab =
    rawTab === "suppliers" ? "suppliers" : "purchase-orders";

  const handleTabChange = (nextTab: string) => {
    setSearchParams(
      () => {
        const next = new URLSearchParams();
        next.set("tab", nextTab);
        return next;
      },
      { replace: true },
    );
  };

  /* ── PO state ──────────────────────────────────────────── */
  const [statusFilter, setStatusFilter] = React.useState<number | undefined>(
    undefined,
  );
  const [poSearch, setPoSearch] = React.useState("");
  const [poPage, setPoPage] = React.useState(1);
  const [poPageSize, setPoPageSize] = React.useState(20);

  const [poDialogOpen, setPoDialogOpen] = React.useState(false);
  const [grnPoId, setGrnPoId] = React.useState<number | null>(null);
  const [detailPoId, setDetailPoId] = React.useState<number | null>(null);
  const [cancelTarget, setCancelTarget] =
    React.useState<PurchaseOrderSummaryDto | null>(null);

  /* ── Supplier state ────────────────────────────────────── */
  const [supplierSearch, setSupplierSearch] = React.useState("");
  const [supplierDialogOpen, setSupplierDialogOpen] = React.useState(false);

  const poListQuery = useQuery({
    queryKey: procurementKeys.purchaseOrders({
      status: statusFilter,
      search: poSearch.trim() || undefined,
      page: poPage,
      size: poPageSize,
    }),
    queryFn: () =>
      procurementApi.listPurchaseOrders({
        status: statusFilter,
        search: poSearch.trim() || undefined,
        page: poPage,
        size: poPageSize,
      }),
  });

  const poDetailQuery = useQuery({
    queryKey: procurementKeys.purchaseOrderDetail(detailPoId ?? 0),
    queryFn: () => procurementApi.getPurchaseOrder(detailPoId!),
    enabled: detailPoId !== null,
  });

  const suppliersQuery = useQuery({
    queryKey: procurementKeys.suppliers({
      search: supplierSearch.trim() || undefined,
    }),
    queryFn: () =>
      procurementApi.listSuppliers({
        search: supplierSearch.trim() || undefined,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: number }) =>
      procurementApi.updatePurchaseOrderStatus(id, { status }),
    onSuccess: (res) => {
      const msg =
        res.status === PURCHASE_ORDER_STATUS.Ordered
          ? `Đã duyệt đặt đơn ${res.poNumber}`
          : `Đã hủy đơn ${res.poNumber}`;
      toast.success(msg);
      setCancelTarget(null);
      void queryClient.invalidateQueries({ queryKey: procurementKeys.all });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Cập nhật trạng thái PO thất bại",
      );
    },
  });

  const poColumns = React.useMemo<ColumnDef<PurchaseOrderSummaryDto, unknown>[]>(
    () => [
      {
        accessorKey: "poNumber",
        header: "Mã PO",
        cell: ({ row }) => (
          <div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDetailPoId(row.original.purchaseOrderId);
              }}
              className="font-mono text-xs font-semibold text-primary-ink hover:underline cursor-pointer"
            >
              {row.original.poNumber}
            </button>
            {row.original.expectedDeliveryDate && (
              <div className="text-[11px] text-foreground-subtle">
                Dự kiến: {formatDate(row.original.expectedDeliveryDate)}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "supplierName",
        header: "Nhà cung cấp",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.supplierName}
            </div>
            <div className="font-mono text-[11px] text-foreground-subtle">
              {row.original.supplierCode}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => {
          const meta = PO_STATUS_META[row.original.status] ?? {
            label: row.original.statusName,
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
        id: "progress",
        header: "Tiến độ nhận hàng",
        cell: ({ row }) => {
          const ordered = row.original.totalOrderedQty;
          const received = row.original.totalReceivedQty;
          const pct =
            ordered > 0
              ? Math.min(100, Math.round((received / ordered) * 100))
              : 0;
          return (
            <div className="min-w-[120px] space-y-1">
              <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                <span className="font-medium text-foreground">
                  {received} / {ordered}
                </span>
                <span className="text-[11px] text-foreground-subtle">
                  {pct}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    pct === 100 ? "bg-success" : "bg-primary",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "totalEstimatedCostMinor",
        header: "Tổng giá trị dự kiến",
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalEstimatedCostMinor)}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: ({ row }) => {
          const po = row.original;
          const isDraft = po.status === PURCHASE_ORDER_STATUS.Draft;
          const canReceive =
            po.status === PURCHASE_ORDER_STATUS.Ordered ||
            po.status === PURCHASE_ORDER_STATUS.PartiallyReceived;
          const canCancel =
            (po.status === PURCHASE_ORDER_STATUS.Draft ||
              po.status === PURCHASE_ORDER_STATUS.Ordered) &&
            po.totalReceivedQty === 0;

          return (
            <div
              className="flex flex-wrap items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              {canEdit && isDraft && (
                <Button
                  size="sm"
                  variant="tonal"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: po.purchaseOrderId,
                      status: PURCHASE_ORDER_STATUS.Ordered,
                    })
                  }
                >
                  <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Duyệt đặt
                </Button>
              )}

              {canEdit && canReceive && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setGrnPoId(po.purchaseOrderId)}
                >
                  <Package className="h-3.5 w-3.5" aria-hidden="true" />
                  Nhập kho (GRN)
                </Button>
              )}

              {canEdit && canCancel && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger hover:bg-danger-bg hover:text-danger"
                  disabled={statusMutation.isPending}
                  onClick={() => setCancelTarget(po)}
                >
                  <Prohibit className="h-3.5 w-3.5" aria-hidden="true" />
                  Hủy
                </Button>
              )}

              {(!canEdit || (!isDraft && !canReceive && !canCancel)) && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDetailPoId(po.purchaseOrderId)}
                >
                  Chi tiết
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [canEdit, statusMutation],
  );

  const supplierColumns = React.useMemo<ColumnDef<SupplierDto, unknown>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Mã NCC",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary-ink">
            {row.original.code}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Tên nhà cung cấp",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.name}
            </div>
            {row.original.address && (
              <div className="max-w-xs truncate text-xs text-foreground-subtle">
                {row.original.address}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "contactName",
        header: "Liên hệ",
        cell: ({ row }) => (
          <div className="text-xs">
            <div className="text-foreground">
              {row.original.contactName || "—"}
            </div>
            <div className="font-mono text-foreground-subtle">
              {[row.original.phone, row.original.email]
                .filter(Boolean)
                .join(" · ") || "—"}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
            {row.original.isActive ? "Đang hoạt động" : "Ngừng hợp tác"}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  const detailPo = poDetailQuery.data;
  const detailMeta = detailPo
    ? PO_STATUS_META[detailPo.status] ?? {
        label: detailPo.statusName,
        tone: "neutral" as const,
      }
    : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý nhập hàng (PO & GRN)"
        description="Quản lý nhà cung cấp, đơn đặt hàng (Purchase Order) và phiếu nhập kho theo lô (Goods Receipt)."
        actions={
          canEdit ? (
            activeTab === "suppliers" ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSupplierDialogOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Thêm nhà cung cấp
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setPoDialogOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tạo đơn nhập hàng
              </Button>
            )
          ) : null
        }
      />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="purchase-orders">
            Đơn nhập hàng (PO &amp; GRN)
          </TabsTrigger>
          <TabsTrigger value="suppliers">Nhà cung cấp</TabsTrigger>
        </TabsList>

        <TabsContent value="purchase-orders" className="space-y-4">
          {/* Status filter chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PO_STATUS_FILTERS.map((chip) => {
              const active = statusFilter === chip.value;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setStatusFilter(chip.value);
                    setPoPage(1);
                  }}
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-subtle text-foreground-muted hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <DataView.Root
            maxHeight
            data={poListQuery.data?.items ?? []}
            columns={poColumns}
            isLoading={poListQuery.isLoading}
            isFetching={poListQuery.isFetching}
            isError={poListQuery.isError}
            onRetry={() => void poListQuery.refetch()}
            manualPagination
            page={poPage}
            pageSize={poPageSize}
            total={poListQuery.data?.total ?? 0}
            onPageChange={setPoPage}
            onPageSizeChange={(nextSize) => {
              setPoPageSize(nextSize);
              setPoPage(1);
            }}
            searchValue={poSearch}
            onSearchChange={(val) => {
              setPoSearch(val);
              setPoPage(1);
            }}
          >
            <DataView.Header
              title="Danh sách đơn nhập hàng"
              description="Theo dõi tiến độ nhập kho và ghi nhận giá vốn lô hàng (Batch COGS)."
            />
            <DataView.Toolbar searchPlaceholder="Tìm theo mã PO, nhà cung cấp..." />
            <DataView.Content<PurchaseOrderSummaryDto>
              emptyMessage="Chưa có đơn nhập hàng nào phù hợp."
              onRowClick={(po) => setDetailPoId(po.purchaseOrderId)}
            />
            <DataView.Pagination />
          </DataView.Root>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <DataView.Root
            maxHeight
            data={suppliersQuery.data ?? []}
            columns={supplierColumns}
            isLoading={suppliersQuery.isLoading}
            isFetching={suppliersQuery.isFetching}
            isError={suppliersQuery.isError}
            onRetry={() => void suppliersQuery.refetch()}
            searchValue={supplierSearch}
            onSearchChange={setSupplierSearch}
            initialPageSize={20}
          >
            <DataView.Header
              title="Danh sách nhà cung cấp"
              description="Đối tác cung ứng hàng hóa và nguyên vật liệu."
            />
            <DataView.Toolbar
              searchPlaceholder="Tìm theo mã, tên, SĐT, email..."
              actions={
                canEdit ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSupplierDialogOpen(true)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Thêm nhà cung cấp
                  </Button>
                ) : null
              }
            />
            <DataView.Content emptyMessage="Chưa có nhà cung cấp nào." />
            <DataView.Pagination />
          </DataView.Root>
        </TabsContent>
      </Tabs>

      {/* Create Supplier Modal */}
      <SupplierFormDialog
        open={supplierDialogOpen}
        onOpenChange={setSupplierDialogOpen}
      />

      {/* Create PO Modal */}
      <PurchaseOrderFormDialog
        open={poDialogOpen}
        onOpenChange={setPoDialogOpen}
      />

      {/* Create GRN Modal */}
      <GoodsReceiptDialog
        purchaseOrderId={grnPoId}
        open={grnPoId !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setGrnPoId(null);
        }}
      />

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelTarget !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setCancelTarget(null);
        }}
      >
        <DialogContent
          title="Xác nhận hủy đơn nhập hàng"
          description={
            cancelTarget
              ? `Bạn có chắc chắn muốn hủy đơn ${cancelTarget.poNumber} (${cancelTarget.supplierName})? Thao tác này không thể hoàn tác.`
              : undefined
          }
        >
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={statusMutation.isPending}
            >
              Đóng
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={statusMutation.isPending}
              onClick={() => {
                if (!cancelTarget) return;
                statusMutation.mutate({
                  id: cancelTarget.purchaseOrderId,
                  status: PURCHASE_ORDER_STATUS.Cancelled,
                });
              }}
            >
              {statusMutation.isPending ? "Đang hủy..." : "Xác nhận hủy PO"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* PO Detail Drawer */}
      <Drawer
        open={detailPoId !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDetailPoId(null);
        }}
        title={detailPo ? `Đơn nhập ${detailPo.poNumber}` : "Chi tiết đơn nhập"}
        subtitle={
          detailPo
            ? `${detailPo.supplierName} (${detailPo.supplierCode})`
            : undefined
        }
        footer={
          detailPo ? (
            <>
              <Button variant="outline" onClick={() => setDetailPoId(null)}>
                Đóng
              </Button>
              {canEdit &&
                (detailPo.status === PURCHASE_ORDER_STATUS.Ordered ||
                  detailPo.status ===
                    PURCHASE_ORDER_STATUS.PartiallyReceived) && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      const targetId = detailPo.purchaseOrderId;
                      setDetailPoId(null);
                      setGrnPoId(targetId);
                    }}
                  >
                    <Package className="h-4 w-4" aria-hidden="true" />
                    Nhập kho (GRN)
                  </Button>
                )}
            </>
          ) : undefined
        }
      >
        {poDetailQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : detailPo ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle p-3.5">
              <div className="space-y-1">
                <div className="text-foreground-subtle">Trạng thái</div>
                {detailMeta && (
                  <Badge dot variant={detailMeta.tone}>
                    {detailMeta.label}
                  </Badge>
                )}
              </div>
              <div className="space-y-1 text-right">
                <div className="text-foreground-subtle">Ngày tạo</div>
                <div className="font-mono font-medium text-foreground">
                  {formatDateTime(detailPo.createdAt)}
                </div>
              </div>
            </div>

            {detailPo.notes && (
              <div className="rounded-xl bg-surface-subtle/60 p-3 text-foreground-muted whitespace-pre-line">
                {detailPo.notes}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                Danh sách SKU ({detailPo.items.length})
              </div>
              <div className="space-y-2">
                {detailPo.items.map((item) => (
                  <div
                    key={item.purchaseOrderItemId}
                    className="flex items-center justify-between gap-3 rounded-lg bg-surface-subtle/60 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-primary-ink">
                        {item.skuCode}
                      </div>
                      <div className="truncate text-foreground">
                        {item.productName}
                      </div>
                      <div className="font-mono text-[11px] text-foreground-subtle">
                        Đơn giá: {formatCurrency(item.unitCostMinor)}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="font-semibold text-foreground">
                        {item.receivedQty} / {item.orderedQty}
                      </div>
                      <div className="text-[11px] text-foreground-subtle">
                        Còn lại: {item.remainingQty}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Lịch sử phiếu nhập kho ({detailPo.goodsReceipts.length})
              </div>
              {detailPo.goodsReceipts.length === 0 ? (
                <div className="rounded-lg bg-surface-subtle/50 py-6 text-center text-foreground-subtle">
                  Chưa có phiếu nhập kho (GRN) nào.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {detailPo.goodsReceipts.map((grn) => (
                    <div
                      key={grn.goodsReceiptId}
                      className="rounded-lg bg-surface-subtle/60 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-foreground">
                          {grn.grnNumber}
                        </span>
                        <span className="font-mono text-[11px] text-foreground-subtle">
                          {formatDateTime(grn.receivedAt)}
                        </span>
                      </div>
                      {grn.notes && (
                        <div className="text-foreground-muted">{grn.notes}</div>
                      )}
                      <div className="space-y-1">
                        {grn.items.map((gi) => (
                          <div
                            key={gi.goodsReceiptItemId}
                            className="flex items-center justify-between gap-2 rounded bg-surface px-2.5 py-1.5 font-mono text-[11px]"
                          >
                            <span className="text-foreground">
                              {gi.batchCode} (HSD: {formatDate(gi.expiryDate)})
                            </span>
                            <span className="tabular-nums text-foreground-muted">
                              +{gi.receivedQty} ×{" "}
                              {formatCurrency(gi.unitCostMinor)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
