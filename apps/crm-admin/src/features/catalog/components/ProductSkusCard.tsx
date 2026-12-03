import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "@phosphor-icons/react";
import { catalogApi, type ProductDetailDto } from "../api";
import {
  VariantMatrixGenerator,
  type GeneratedSkuRow,
} from "./VariantMatrixGenerator";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ProductSkusCardProps {
  productId: number;
  productSlug: string | null | undefined;
  skus: ProductDetailDto["skus"];
  canEdit: boolean;
}

export function ProductSkusCard({
  productId,
  productSlug,
  skus,
  canEdit,
}: ProductSkusCardProps) {
  const queryClient = useQueryClient();

  const [newSkuCode, setNewSkuCode] = React.useState("");
  const [newSkuPrice, setNewSkuPrice] = React.useState("299000");
  const [optAttrId, setOptAttrId] = React.useState("");
  const [optVal, setOptVal] = React.useState("");
  const [addSkuModalOpen, setAddSkuModalOpen] = React.useState(false);
  const [addSkuTab, setAddSkuTab] = React.useState<"matrix" | "single">(
    "matrix",
  );

  const attributesQuery = useQuery({
    queryKey: ["catalog", "attributes-variant"],
    queryFn: () =>
      catalogApi.listAttributes({ page: 1, size: 100, isVariant: true }),
  });

  const variantAttributes = attributesQuery.data?.items ?? [];

  const addSkuMutation = useMutation({
    mutationFn: () =>
      catalogApi.createSku(productId, {
        skuCode: newSkuCode.trim().toUpperCase(),
        priceMinor: Math.max(0, Number(newSkuPrice) || 0),
        isActive: true,
        options:
          optAttrId && optVal.trim()
            ? [{ attributeId: Number(optAttrId), value: optVal.trim() }]
            : [],
      }),
    onSuccess: () => {
      toast("Đã thêm biến thể SKU mới");
      setNewSkuCode("");
      setOptVal("");
      setAddSkuModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Thêm SKU thất bại", "error"),
  });

  const bulkCreateSkusMutation = useMutation({
    mutationFn: async (rows: GeneratedSkuRow[]) => {
      for (const row of rows) {
        await catalogApi.createSku(productId, {
          skuCode: row.skuCode.trim().toUpperCase(),
          priceMinor: Math.max(0, Number(row.priceMinor) || 0),
          isActive: row.isActive,
          options: row.options.map((o) => ({
            attributeId: o.attributeId,
            value: o.value,
          })),
        });
      }
    },
    onSuccess: (_res, rows) => {
      toast(`Đã tạo thêm ${rows.length} biến thể SKU`);
      setAddSkuModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Tạo hàng loạt SKU thất bại",
        "error",
      ),
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Biến thể SKU ({skus.length})</CardTitle>
          {canEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddSkuModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Thêm SKU
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {skus.length === 0 ? (
            <p className="text-xs text-foreground-subtle">
              Sản phẩm chưa có SKU nào.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle rounded-md border border-border">
              {skus.map((sku) => (
                <div
                  key={sku.skuId}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-primary-ink">
                      {sku.skuCode}
                    </div>
                    <div className="text-xs text-foreground-muted">
                      {(sku.options ?? []).length > 0
                        ? (sku.options ?? [])
                            .map((o) => `${o.attributeName}: ${o.value}`)
                            .join(" · ")
                        : "Mặc định"}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-semibold text-foreground tabular-nums">
                      {formatCurrency(sku.priceMinor)}
                    </div>
                    <div className="text-foreground-subtle tabular-nums">
                      Khả dụng: {sku.available} (Tồn {sku.quantityOnHand})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={addSkuModalOpen} onOpenChange={setAddSkuModalOpen}>
        <DialogContent title="Thêm biến thể SKU" className="max-w-3xl">
          <div className="space-y-4">
            <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-1">
              <button
                type="button"
                onClick={() => setAddSkuTab("matrix")}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  addSkuTab === "matrix"
                    ? "bg-surface font-semibold text-foreground shadow-sm"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                Tạo hàng loạt (Ma trận)
              </button>
              <button
                type="button"
                onClick={() => setAddSkuTab("single")}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  addSkuTab === "single"
                    ? "bg-surface font-semibold text-foreground shadow-sm"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                Tạo 1 SKU lẻ
              </button>
            </div>

            {addSkuTab === "matrix" ? (
              <VariantMatrixGenerator
                variantAttributes={variantAttributes}
                defaultPrefix={(productSlug ?? "SKU").toUpperCase()}
                existingSkuCodes={skus.map((s) => s.skuCode)}
                submitLabel="Lưu biến thể mới"
                isSubmitting={bulkCreateSkusMutation.isPending}
                onGenerate={(rows) => bulkCreateSkusMutation.mutate(rows)}
              />
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSkuCode.trim()) return;
                  addSkuMutation.mutate();
                }}
                className="space-y-3 rounded-lg border border-border bg-surface-subtle p-3.5"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground-muted">
                      Mã SKU *
                    </label>
                    <Input
                      required
                      maxLength={64}
                      value={newSkuCode}
                      onChange={(e) => setNewSkuCode(e.target.value)}
                      placeholder="VD: AT-BLK-L"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground-muted">
                      Giá bán (VNĐ) *
                    </label>
                    <Input
                      type="number"
                      min={0}
                      required
                      value={newSkuPrice}
                      onChange={(e) => setNewSkuPrice(e.target.value)}
                      placeholder="299000"
                    />
                  </div>
                </div>
                {variantAttributes.length > 0 && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-foreground-muted">
                        Thuộc tính (tùy chọn)
                      </label>
                      <Select
                        value={optAttrId || "__none__"}
                        onValueChange={(v) =>
                          setOptAttrId(v === "__none__" ? "" : v)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="-- Thuộc tính --" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">
                            -- Thuộc tính --
                          </SelectItem>
                          {variantAttributes.map((attr) => (
                            <SelectItem
                              key={attr.attributeId}
                              value={String(attr.attributeId)}
                            >
                              {attr.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-foreground-muted">
                        Giá trị thuộc tính
                      </label>
                      <Input
                        value={optVal}
                        onChange={(e) => setOptVal(e.target.value)}
                        placeholder="VD: Đen, L..."
                      />
                    </div>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAddSkuModalOpen(false)}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    variant="cta"
                    size="sm"
                    disabled={addSkuMutation.isPending}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {addSkuMutation.isPending ? "Đang thêm..." : "Thêm SKU"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
