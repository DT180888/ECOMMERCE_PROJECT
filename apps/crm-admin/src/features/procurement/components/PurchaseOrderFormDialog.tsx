import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash } from "@phosphor-icons/react";
import { catalogApi, type AdminSkuDto } from "@/features/catalog";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { procurementApi, procurementKeys } from "../api";

interface PoLineDraft {
  key: string;
  skuId: string;
  orderedQty: string;
  unitCostMinor: string;
}

function createEmptyLine(): PoLineDraft {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    skuId: "",
    orderedQty: "10",
    unitCostMinor: "0",
  };
}

export interface PurchaseOrderFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseOrderFormDialog({
  open,
  onOpenChange,
}: PurchaseOrderFormDialogProps) {
  const queryClient = useQueryClient();

  const [supplierId, setSupplierId] = React.useState("");
  const [expectedDeliveryDate, setExpectedDeliveryDate] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitImmediately, setSubmitImmediately] = React.useState(true);
  const [lines, setLines] = React.useState<PoLineDraft[]>([createEmptyLine()]);
  const [skuSearch, setSkuSearch] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setSupplierId("");
      setExpectedDeliveryDate("");
      setNotes("");
      setSubmitImmediately(true);
      setLines([createEmptyLine()]);
      setSkuSearch("");
    }
  }, [open]);

  const suppliersQuery = useQuery({
    queryKey: procurementKeys.suppliers({ isActive: true }),
    queryFn: () => procurementApi.listSuppliers({ isActive: true }),
    enabled: open,
  });

  const skusQuery = useQuery({
    queryKey: ["catalog", "skus", "procurement-picker", skuSearch],
    queryFn: () =>
      catalogApi.listSkus({
        page: 1,
        size: 50,
        skuCode: skuSearch.trim() || undefined,
      }),
    enabled: open,
  });

  const [skuCache, setSkuCache] = React.useState<Record<number, AdminSkuDto>>(
    {},
  );

  React.useEffect(() => {
    const items = skusQuery.data?.items;
    if (!items || items.length === 0) return;
    setSkuCache((prev) => {
      const next = { ...prev };
      for (const s of items) {
        next[s.skuId] = s;
      }
      return next;
    });
  }, [skusQuery.data]);

  const supplierOptions = React.useMemo<ComboboxOption[]>(
    () =>
      (suppliersQuery.data ?? []).map((s) => ({
        value: String(s.supplierId),
        label: s.name,
        description: `${s.code}${s.phone ? ` · ${s.phone}` : ""}`,
      })),
    [suppliersQuery.data],
  );

  const skuOptions = React.useMemo<ComboboxOption[]>(
    () =>
      (skusQuery.data?.items ?? []).map((s) => ({
        value: String(s.skuId),
        label: `${s.skuCode} — ${s.productName}`,
        description: `Giá bán: ${formatCurrency(s.priceMinor)} · Tồn: ${s.quantityOnHand}`,
      })),
    [skusQuery.data],
  );

  const totalEstimatedCostMinor = React.useMemo(
    () =>
      lines.reduce((acc, line) => {
        const qty = Math.max(0, Number(line.orderedQty) || 0);
        const cost = Math.max(0, Number(line.unitCostMinor) || 0);
        return acc + qty * cost;
      }, 0),
    [lines],
  );

  const createMutation = useMutation({
    mutationFn: () =>
      procurementApi.createPurchaseOrder({
        supplierId: Number(supplierId),
        expectedDeliveryDate: expectedDeliveryDate
          ? new Date(`${expectedDeliveryDate}T00:00:00Z`).toISOString()
          : null,
        notes: notes.trim() || null,
        submitImmediately,
        items: lines.map((line) => ({
          skuId: Number(line.skuId),
          orderedQty: Math.max(1, Math.floor(Number(line.orderedQty) || 0)),
          unitCostMinor: Math.max(
            0,
            Math.round(Number(line.unitCostMinor) || 0),
          ),
        })),
      }),
    onSuccess: (created) => {
      toast.success(
        `Đã tạo đơn nhập hàng ${created.poNumber} (${created.statusName})`,
      );
      void queryClient.invalidateQueries({ queryKey: procurementKeys.all });
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Tạo đơn nhập hàng thất bại",
      );
    },
  });

  const updateLine = (key: string, patch: Partial<PoLineDraft>) => {
    setLines((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  };

  const addLine = () => {
    setLines((prev) => [...prev, createEmptyLine()]);
  };

  const removeLine = (key: string) => {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.key !== key) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId) {
      toast.warning("Vui lòng chọn nhà cung cấp");
      return;
    }
    if (lines.length === 0) {
      toast.warning("Đơn nhập hàng phải có ít nhất 1 dòng SKU");
      return;
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.skuId) {
        toast.warning(`Dòng #${i + 1}: vui lòng chọn SKU`);
        return;
      }
      const qty = Number(line.orderedQty);
      if (!Number.isFinite(qty) || qty <= 0) {
        toast.warning(`Dòng #${i + 1}: số lượng đặt phải lớn hơn 0`);
        return;
      }
      const cost = Number(line.unitCostMinor);
      if (!Number.isFinite(cost) || cost < 0) {
        toast.warning(`Dòng #${i + 1}: đơn giá nhập không được âm`);
        return;
      }
    }
    createMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Tạo đơn nhập hàng (Purchase Order)"
        description="Chọn nhà cung cấp và danh sách SKU cần nhập kho."
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Nhà cung cấp <span className="text-danger">*</span>
              </Label>
              <Combobox
                portaled={false}
                value={supplierId}
                onChange={(val) => setSupplierId(val)}
                options={supplierOptions}
                isLoading={suppliersQuery.isLoading}
                placeholder="-- Chọn nhà cung cấp --"
                searchPlaceholder="Tìm tên hoặc mã NCC..."
                emptyMessage="Chưa có nhà cung cấp hoạt động."
              />
            </div>

            <div className="space-y-1.5">
              <Label>Ngày dự kiến giao hàng</Label>
              <DatePicker
                portaled={false}
                value={expectedDeliveryDate}
                onChange={setExpectedDeliveryDate}
                placeholder="Chọn ngày dự kiến..."
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="po-notes">Ghi chú đơn nhập</Label>
            <Textarea
              id="po-notes"
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi chú giao nhận, điều khoản thanh toán..."
              className="min-h-[68px]"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Label>
                Chi tiết mặt hàng (SKU) <span className="text-danger">*</span>
              </Label>
              <Button
                type="button"
                variant="tonal"
                size="sm"
                onClick={addLine}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Thêm dòng SKU
              </Button>
            </div>

            <div className="space-y-2">
              {lines.map((line, index) => {
                const selectedSku = line.skuId
                  ? skuCache[Number(line.skuId)]
                  : undefined;
                const qty = Math.max(0, Number(line.orderedQty) || 0);
                const cost = Math.max(0, Number(line.unitCostMinor) || 0);
                const lineSubtotal = qty * cost;

                return (
                  <div
                    key={line.key}
                    className="grid grid-cols-1 gap-2 rounded-lg bg-surface-subtle/60 p-3 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="space-y-1 sm:col-span-5">
                      <span className="text-[11px] font-medium text-foreground-muted">
                        SKU #{index + 1}
                      </span>
                      <Combobox
                        portaled={false}
                        value={line.skuId}
                        selectedLabel={
                          selectedSku
                            ? `${selectedSku.skuCode} — ${selectedSku.productName}`
                            : undefined
                        }
                        searchValue={skuSearch}
                        onSearchChange={setSkuSearch}
                        isLoading={skusQuery.isFetching}
                        onChange={(val) => {
                          const matched = skuCache[Number(val)];
                          updateLine(line.key, {
                            skuId: val,
                            unitCostMinor:
                              line.unitCostMinor === "0" && matched
                                ? String(Math.round(matched.priceMinor * 0.6))
                                : line.unitCostMinor,
                          });
                        }}
                        options={skuOptions}
                        placeholder="-- Chọn SKU --"
                        searchPlaceholder="Tìm theo mã SKU..."
                        emptyMessage="Không tìm thấy SKU."
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <span className="text-[11px] font-medium text-foreground-muted">
                        Số lượng đặt
                      </span>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        value={line.orderedQty}
                        onChange={(e) =>
                          updateLine(line.key, { orderedQty: e.target.value })
                        }
                        className="bg-surface font-mono tabular-nums"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-3">
                      <span className="text-[11px] font-medium text-foreground-muted">
                        Đơn giá nhập (₫)
                      </span>
                      <Input
                        type="number"
                        min={0}
                        step={100}
                        value={line.unitCostMinor}
                        onChange={(e) =>
                          updateLine(line.key, {
                            unitCostMinor: e.target.value,
                          })
                        }
                        className="bg-surface font-mono tabular-nums"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:justify-end">
                      <div className="text-right">
                        <div className="text-[10px] text-foreground-subtle">
                          Thành tiền
                        </div>
                        <div className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          {formatCurrency(lineSubtotal)}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={lines.length === 1}
                        aria-label={`Xóa dòng ${index + 1}`}
                        onClick={() => removeLine(line.key)}
                        className="text-foreground-muted hover:text-danger"
                      >
                        <Trash className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-subtle px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <Checkbox
                checked={submitImmediately}
                onCheckedChange={(checked) => setSubmitImmediately(checked)}
              />
              <span>Đặt hàng ngay — Ordered (bỏ chọn để lưu Nháp)</span>
            </label>

            <div className="text-right">
              <span className="mr-2 text-xs text-foreground-muted">
                Tổng giá trị dự kiến:
              </span>
              <span className="font-mono text-base font-bold tabular-nums text-primary-ink">
                {formatCurrency(totalEstimatedCostMinor)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Đang tạo PO..." : "Tạo đơn nhập hàng"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
