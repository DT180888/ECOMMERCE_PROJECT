import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Package, WarningCircle } from "@phosphor-icons/react";
import { formatCurrency, formatDate } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { procurementApi, procurementKeys } from "../api";
import { PO_STATUS_META, type CreateGoodsReceiptPayload } from "../types";

interface GrnLineDraft {
  purchaseOrderItemId: number;
  skuId: number;
  skuCode: string;
  productName: string;
  orderedQty: number;
  alreadyReceivedQty: number;
  remainingQty: number;
  receivedQty: string;
  unitCostMinor: string;
  batchCode: string;
  expiryDate: string;
  manufacturedAt: string;
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayCompact(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

function suggestBatchCode(skuCode: string): string {
  const cleanSku = skuCode.replace(/[^a-zA-Z0-9-_]/g, "").slice(0, 32);
  return `LOT-${todayCompact()}-${cleanSku || "SKU"}`.slice(0, 64);
}

export interface GoodsReceiptDialogProps {
  purchaseOrderId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GoodsReceiptDialog({
  purchaseOrderId,
  open,
  onOpenChange,
}: GoodsReceiptDialogProps) {
  const queryClient = useQueryClient();

  const [notes, setNotes] = React.useState("");
  const [rows, setRows] = React.useState<GrnLineDraft[]>([]);

  /**
   * Idempotency-Key guard:
   * - Reuse the same UUID when retrying/double-clicking with identical payload.
   * - Generate a fresh UUID whenever payload changes or dialog reopens.
   */
  const idempotencyRef = React.useRef<{
    fingerprint: string;
    key: string;
  } | null>(null);

  React.useEffect(() => {
    if (!open) {
      idempotencyRef.current = null;
      setNotes("");
      setRows([]);
    }
  }, [open, purchaseOrderId]);

  const detailQuery = useQuery({
    queryKey: procurementKeys.purchaseOrderDetail(purchaseOrderId ?? 0),
    queryFn: () => procurementApi.getPurchaseOrder(purchaseOrderId!),
    enabled: open && purchaseOrderId !== null,
  });

  React.useEffect(() => {
    if (!open || !detailQuery.data) return;
    const defaultExpiry = addDaysIso(90);
    const remainingItems = detailQuery.data.items.filter(
      (item) => item.remainingQty > 0,
    );
    setRows(
      remainingItems.map((item) => ({
        purchaseOrderItemId: item.purchaseOrderItemId,
        skuId: item.skuId,
        skuCode: item.skuCode,
        productName: item.productName,
        orderedQty: item.orderedQty,
        alreadyReceivedQty: item.receivedQty,
        remainingQty: item.remainingQty,
        receivedQty: String(item.remainingQty),
        unitCostMinor: String(item.unitCostMinor),
        batchCode: suggestBatchCode(item.skuCode),
        expiryDate: defaultExpiry,
        manufacturedAt: "",
      })),
    );
    idempotencyRef.current = null;
  }, [open, detailQuery.data]);

  const mutation = useMutation({
    mutationFn: async ({
      payload,
      idempotencyKey,
    }: {
      payload: CreateGoodsReceiptPayload;
      idempotencyKey: string;
    }) => procurementApi.createGoodsReceipt(purchaseOrderId!, payload, idempotencyKey),
    onSuccess: (result) => {
      if (result.isReplayed) {
        toast.info(
          "Yêu cầu nhập kho đã được xử lý trước đó (Idempotent Replay)",
        );
      } else {
        toast.success(
          `Đã nhập kho ${result.data.grnNumber} (${result.data.items.length} lô hàng)`,
        );
      }

      idempotencyRef.current = null;

      void queryClient.invalidateQueries({ queryKey: ["procurement"] });
      void queryClient.invalidateQueries({ queryKey: ["catalog"] });
      void queryClient.invalidateQueries({ queryKey: ["inventory"] });
      void queryClient.invalidateQueries({ queryKey: ["sku-batches"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });

      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Tạo phiếu nhập kho thất bại",
      );
    },
  });

  const updateRow = (
    purchaseOrderItemId: number,
    patch: Partial<GrnLineDraft>,
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.purchaseOrderItemId === purchaseOrderItemId
          ? { ...row, ...patch }
          : row,
      ),
    );
  };

  const totalReceivingValue = React.useMemo(
    () =>
      rows.reduce((sum, r) => {
        const qty = Math.max(0, Number(r.receivedQty) || 0);
        const cost = Math.max(0, Number(r.unitCostMinor) || 0);
        return sum + qty * cost;
      }, 0),
    [rows],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purchaseOrderId) return;

    const activeItems: CreateGoodsReceiptPayload["items"] = [];

    for (const r of rows) {
      const qty = Number(r.receivedQty);
      if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) {
        toast.warning(
          `${r.skuCode}: số lượng nhận phải là số nguyên không âm`,
        );
        return;
      }
      if (qty > r.remainingQty) {
        toast.warning(
          `${r.skuCode}: số lượng nhận (${qty}) vượt quá còn lại (${r.remainingQty})`,
        );
        return;
      }
      if (qty === 0) continue;

      const cost = Number(r.unitCostMinor);
      if (!Number.isFinite(cost) || cost < 0) {
        toast.warning(`${r.skuCode}: đơn giá nhập không được âm`);
        return;
      }
      if (!r.batchCode.trim()) {
        toast.warning(`${r.skuCode}: vui lòng nhập mã lô (BatchCode)`);
        return;
      }
      if (!r.expiryDate) {
        toast.warning(`${r.skuCode}: vui lòng chọn hạn sử dụng`);
        return;
      }

      activeItems.push({
        purchaseOrderItemId: r.purchaseOrderItemId,
        receivedQty: qty,
        unitCostMinor: Math.round(cost),
        batchCode: r.batchCode.trim(),
        expiryDate: new Date(`${r.expiryDate}T00:00:00Z`).toISOString(),
        ...(r.manufacturedAt
          ? {
              manufacturedAt: new Date(
                `${r.manufacturedAt}T00:00:00Z`,
              ).toISOString(),
            }
          : {}),
      });
    }

    if (activeItems.length === 0) {
      toast.warning("Vui lòng nhập số lượng nhận > 0 cho ít nhất 1 mặt hàng");
      return;
    }

    const payload: CreateGoodsReceiptPayload = {
      notes: notes.trim() || undefined,
      items: activeItems,
    };

    const fingerprint = JSON.stringify({
      poId: purchaseOrderId,
      notes: payload.notes ?? null,
      items: payload.items,
    });

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.fingerprint !== fingerprint
    ) {
      idempotencyRef.current = {
        fingerprint,
        key: crypto.randomUUID(),
      };
    }

    mutation.mutate({
      payload,
      idempotencyKey: idempotencyRef.current.key,
    });
  };

  const po = detailQuery.data;
  const statusMeta = po
    ? PO_STATUS_META[po.status] ?? {
        label: po.statusName,
        tone: "neutral" as const,
      }
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={
          po ? `Nhập kho (GRN) — ${po.poNumber}` : "Nhập kho (Goods Receipt)"
        }
        description={
          po
            ? `Nhà cung cấp: ${po.supplierName} (${po.supplierCode}) · Tạo lô InventoryBatch mới và cộng tồn kho.`
            : "Đang tải thông tin đơn nhập hàng..."
        }
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        {detailQuery.isLoading ? (
          <div className="space-y-3 py-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : detailQuery.isError || !po ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl bg-danger-bg px-4 py-3 text-xs text-danger"
          >
            <div className="flex items-center gap-2">
              <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Không thể tải chi tiết đơn nhập hàng.</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void detailQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-subtle px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold text-foreground">
                  {po.poNumber}
                </span>
                {statusMeta && (
                  <Badge dot variant={statusMeta.tone}>
                    {statusMeta.label}
                  </Badge>
                )}
                {po.expectedDeliveryDate && (
                  <span className="text-foreground-subtle">
                    · Dự kiến: {formatDate(po.expectedDeliveryDate)}
                  </span>
                )}
              </div>
              {po.goodsReceipts.length > 0 && (
                <span className="text-foreground-muted">
                  Đã có {po.goodsReceipts.length} phiếu nhập trước đó
                </span>
              )}
            </div>

            {rows.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-subtle/60 py-8 text-center text-xs text-foreground-muted">
                <Package className="h-7 w-7 text-foreground-subtle" />
                <span>
                  Tất cả sản phẩm trong đơn này đã được nhập đủ số lượng.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {rows.map((row) => {
                  const qtyNum = Number(row.receivedQty);
                  const invalidQty =
                    !Number.isFinite(qtyNum) ||
                    qtyNum < 0 ||
                    qtyNum > row.remainingQty;

                  return (
                    <div
                      key={row.purchaseOrderItemId}
                      className="rounded-lg bg-surface-subtle/60 p-3 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-semibold text-primary-ink">
                            {row.skuCode}
                          </span>
                          <span className="mx-1.5 text-foreground-subtle">
                            ·
                          </span>
                          <span className="text-xs font-medium text-foreground">
                            {row.productName}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-foreground-muted tabular-nums">
                          Đặt: {row.orderedQty} · Đã nhận:{" "}
                          {row.alreadyReceivedQty} ·{" "}
                          <span className="font-semibold text-foreground">
                            Còn lại: {row.remainingQty}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-[11px]">
                            SL nhận (≤ {row.remainingQty})
                          </Label>
                          <Input
                            type="number"
                            min={0}
                            max={row.remainingQty}
                            step={1}
                            value={row.receivedQty}
                            onChange={(e) =>
                              updateRow(row.purchaseOrderItemId, {
                                receivedQty: e.target.value,
                              })
                            }
                            className={`bg-surface font-mono tabular-nums ${
                              invalidQty ? "ring-2 ring-danger/60" : ""
                            }`}
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-3">
                          <Label className="text-[11px]">
                            Giá vốn thực tế (₫)
                          </Label>
                          <Input
                            type="number"
                            min={0}
                            step={100}
                            value={row.unitCostMinor}
                            onChange={(e) =>
                              updateRow(row.purchaseOrderItemId, {
                                unitCostMinor: e.target.value,
                              })
                            }
                            className="bg-surface font-mono tabular-nums"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-3">
                          <Label className="text-[11px]">
                            Mã lô (BatchCode) <span className="text-danger">*</span>
                          </Label>
                          <Input
                            maxLength={64}
                            value={row.batchCode}
                            onChange={(e) =>
                              updateRow(row.purchaseOrderItemId, {
                                batchCode: e.target.value,
                              })
                            }
                            placeholder="LOT-YYYYMMDD-SKU"
                            className="bg-surface font-mono text-xs"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-[11px]">
                            Hạn sử dụng <span className="text-danger">*</span>
                          </Label>
                          <Input
                            type="date"
                            value={row.expiryDate}
                            onChange={(e) =>
                              updateRow(row.purchaseOrderItemId, {
                                expiryDate: e.target.value,
                              })
                            }
                            className="bg-surface font-mono text-xs"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-[11px]">
                            Ngày SX (tùy chọn)
                          </Label>
                          <Input
                            type="date"
                            value={row.manufacturedAt}
                            onChange={(e) =>
                              updateRow(row.purchaseOrderItemId, {
                                manufacturedAt: e.target.value,
                              })
                            }
                            className="bg-surface font-mono text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="grn-notes">Ghi chú phiếu nhập kho (GRN)</Label>
              <Textarea
                id="grn-notes"
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tình trạng bao bì, chứng từ giao nhận..."
                className="min-h-[64px]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-subtle px-3.5 py-2.5 text-xs">
              <span className="text-foreground-muted">
                Phiếu nhập sẽ tạo lô hàng FEFO &amp; ghi nhận đơn giá vốn mới.
              </span>
              <div>
                <span className="mr-2 text-foreground-muted">
                  Tổng giá trị nhập đợt này:
                </span>
                <span className="font-mono text-sm font-bold tabular-nums text-primary-ink">
                  {formatCurrency(totalReceivingValue)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={mutation.isPending}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={mutation.isPending || rows.length === 0}
              >
                {mutation.isPending
                  ? "Đang xác nhận nhập kho..."
                  : "Xác nhận nhập kho (GRN)"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
