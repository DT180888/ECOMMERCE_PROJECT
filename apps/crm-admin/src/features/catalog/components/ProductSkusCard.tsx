import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Check,
  Image as ImageIcon,
  Images,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { catalogApi, type ProductDetailDto } from "../api";
import {
  VariantMatrixGenerator,
  type GeneratedSkuRow,
} from "./VariantMatrixGenerator";
import { formatCurrency, resolveAssetUrl } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProductSkuItem = ProductDetailDto["skus"][number];

export interface ProductSkusCardProps {
  productId: number;
  productSlug: string | null | undefined;
  skus: ProductDetailDto["skus"];
  images?: ProductDetailDto["images"];
  canEdit: boolean;
  canDelete?: boolean;
}

interface EditableOptionRow {
  attributeId: string;
  value: string;
}

export function ProductSkusCard({
  productId,
  productSlug,
  skus,
  images = [],
  canEdit,
  canDelete = false,
}: ProductSkusCardProps) {
  const queryClient = useQueryClient();

  const [newSkuCode, setNewSkuCode] = React.useState("");
  const [newSkuPrice, setNewSkuPrice] = React.useState("299000");
  const [optAttrId, setOptAttrId] = React.useState("");
  const [optVal, setOptVal] = React.useState("");
  const [newSkuImageUrl, setNewSkuImageUrl] = React.useState<string | null>(
    null,
  );
  const [uploadingNewSkuImg, setUploadingNewSkuImg] = React.useState(false);
  const [addSkuModalOpen, setAddSkuModalOpen] = React.useState(false);
  const [addSkuTab, setAddSkuTab] = React.useState<"matrix" | "single">(
    "matrix",
  );

  // Single-Select SKU Image Picker Dialog
  const [imagePickerSkuCode, setImagePickerSkuCode] = React.useState<
    string | null
  >(null);
  const [pickerSelectedUrl, setPickerSelectedUrl] = React.useState<
    string | null
  >(null);
  const [pickerUploadedUrls, setPickerUploadedUrls] = React.useState<string[]>(
    [],
  );
  const [pickerUploading, setPickerUploading] = React.useState(false);

  // Edit SKU modal state
  const [editingSku, setEditingSku] = React.useState<ProductSkuItem | null>(
    null,
  );
  const [editSkuCode, setEditSkuCode] = React.useState("");
  const [editPrice, setEditPrice] = React.useState("0");
  const [editOnHand, setEditOnHand] = React.useState("0");
  const [editReorderPoint, setEditReorderPoint] = React.useState("5");
  const [editIsActive, setEditIsActive] = React.useState(true);
  const [editOptions, setEditOptions] = React.useState<EditableOptionRow[]>([]);

  // Delete SKU modal state
  const [deletingSku, setDeletingSku] = React.useState<ProductSkuItem | null>(
    null,
  );
  const [hardDelete, setHardDelete] = React.useState(false);

  const attributesQuery = useQuery({
    queryKey: ["catalog", "attributes-variant"],
    queryFn: () =>
      catalogApi.listAttributes({ page: 1, size: 100, isVariant: true }),
  });

  const variantAttributes = attributesQuery.data?.items ?? [];

  const skuImageMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const img of images) {
      if (!img.skuCode) continue;
      if (!map.has(img.skuCode) || img.isPrimary) {
        map.set(img.skuCode, img.url);
      }
    }
    return map;
  }, [images]);

  const productLibraryUrls = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const img of images) {
      if (!seen.has(img.url)) {
        seen.add(img.url);
        list.push(img.url);
      }
    }
    return list;
  }, [images]);

  const invalidateCatalog = () => {
    void queryClient.invalidateQueries({
      queryKey: ["catalog", "product-detail", productId],
    });
    void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
  };

  const upsertImagesMutation = useMutation({
    mutationFn: (
      nextImages: Array<{
        url: string;
        isPrimary: boolean;
        sortOrder: number;
        skuCode?: string | null;
      }>,
    ) => catalogApi.upsertProductImages(productId, nextImages),
    onSuccess: () => {
      toast("Đã cập nhật ảnh cho SKU", "success");
      invalidateCatalog();
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật ảnh SKU thất bại",
        "error",
      ),
  });

  const openImagePicker = React.useCallback(
    (skuCode: string) => {
      const linked = images.filter((img) => img.skuCode === skuCode);
      const current =
        linked.find((i) => i.isPrimary)?.url ?? linked[0]?.url ?? null;
      setPickerSelectedUrl(current);
      setPickerUploadedUrls([]);
      setImagePickerSkuCode(skuCode);
    },
    [images],
  );

  const handleTogglePickerUrl = (url: string) => {
    setPickerSelectedUrl((prev) => (prev === url ? null : url));
  };

  const handlePickerUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPickerUploading(true);
    try {
      const uploaded = await catalogApi.uploadTempImages([fileList[0]]);
      const newUrl = uploaded[0]?.url;
      if (newUrl) {
        setPickerUploadedUrls((prev) =>
          prev.includes(newUrl) ? prev : [...prev, newUrl],
        );
        setPickerSelectedUrl(newUrl);
      }
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Tải ảnh mới thất bại",
        "error",
      );
    } finally {
      setPickerUploading(false);
    }
  };

  const handleSavePickerImages = () => {
    if (!imagePickerSkuCode) return;
    const targetSkuCode = imagePickerSkuCode;

    const kept = images
      .filter((img) => img.skuCode !== targetSkuCode)
      .map((img) => ({
        url: img.url,
        isPrimary: img.isPrimary,
        skuCode: img.skuCode ?? null,
      }));

    const existingGeneralUrls = new Set(
      kept.filter((i) => !i.skuCode).map((i) => i.url),
    );
    let hasGeneralPrimary = kept.some((i) => !i.skuCode && i.isPrimary);

    for (const url of pickerUploadedUrls) {
      if (!existingGeneralUrls.has(url)) {
        kept.push({
          url,
          isPrimary: !hasGeneralPrimary,
          skuCode: null,
        });
        hasGeneralPrimary = true;
        existingGeneralUrls.add(url);
      }
    }

    if (pickerSelectedUrl) {
      kept.push({
        url: pickerSelectedUrl,
        isPrimary: true,
        skuCode: targetSkuCode,
      });
    }

    upsertImagesMutation.mutate(
      kept.map((item, idx) => ({
        ...item,
        sortOrder: idx,
      })),
      {
        onSuccess: () => {
          setImagePickerSkuCode(null);
        },
      },
    );
  };

  const handleClearSkuImage = (skuCode: string) => {
    const remaining = images.filter((i) => i.skuCode !== skuCode);
    upsertImagesMutation.mutate(
      remaining.map((item, idx) => ({
        url: item.url,
        isPrimary: item.isPrimary,
        sortOrder: idx,
        skuCode: item.skuCode ?? null,
      })),
    );
  };

  const handleUploadNewSkuImage = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingNewSkuImg(true);
    try {
      const uploaded = await catalogApi.uploadTempImages([fileList[0]]);
      const url = uploaded[0]?.url;
      if (url) setNewSkuImageUrl(url);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Tải ảnh lên thất bại",
        "error",
      );
    } finally {
      setUploadingNewSkuImg(false);
    }
  };

  const addSkuMutation = useMutation({
    mutationFn: async () => {
      const normalizedCode = newSkuCode.trim().toUpperCase();
      await catalogApi.createSku(productId, {
        skuCode: normalizedCode,
        priceMinor: Math.max(0, Number(newSkuPrice) || 0),
        isActive: true,
        options:
          optAttrId && optVal.trim()
            ? [{ attributeId: Number(optAttrId), value: optVal.trim() }]
            : [],
      });
      if (newSkuImageUrl) {
        const existing = images.map((img, idx) => ({
          url: img.url,
          isPrimary: img.isPrimary,
          sortOrder: idx,
          skuCode: img.skuCode ?? null,
        }));
        const hasGeneralPrimary = existing.some(
          (i) => !i.skuCode && i.isPrimary,
        );
        await catalogApi.upsertProductImages(productId, [
          ...existing,
          {
            url: newSkuImageUrl,
            isPrimary: !hasGeneralPrimary,
            sortOrder: existing.length,
            skuCode: null,
          },
          {
            url: newSkuImageUrl,
            isPrimary: true,
            sortOrder: existing.length + 1,
            skuCode: normalizedCode,
          },
        ]);
      }
    },
    onSuccess: () => {
      toast("Đã thêm biến thể SKU mới", "success");
      setNewSkuCode("");
      setOptVal("");
      setNewSkuImageUrl(null);
      setAddSkuModalOpen(false);
      invalidateCatalog();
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
      toast(`Đã tạo thêm ${rows.length} biến thể SKU`, "success");
      setAddSkuModalOpen(false);
      invalidateCatalog();
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Tạo hàng loạt SKU thất bại",
        "error",
      ),
  });

  const openEditModal = React.useCallback((sku: ProductSkuItem) => {
    setEditingSku(sku);
    setEditSkuCode(sku.skuCode);
    setEditPrice(String(sku.priceMinor));
    setEditOnHand(String(sku.quantityOnHand));
    setEditReorderPoint("5");
    setEditIsActive(sku.isActive);
    setEditOptions(
      (sku.options ?? []).map((o) => ({
        attributeId: String(o.attributeId),
        value: o.value,
      })),
    );
  }, []);

  const updateSkuMutation = useMutation({
    mutationFn: () => {
      if (!editingSku) throw new Error("Không xác định SKU cần cập nhật");
      const cleanedOptions = editOptions
        .filter((o) => o.attributeId && o.value.trim())
        .map((o) => ({
          attributeId: Number(o.attributeId),
          value: o.value.trim(),
        }));
      return catalogApi.updateSku(productId, editingSku.skuId, {
        skuCode: editSkuCode.trim().toUpperCase(),
        priceMinor: Math.max(0, Number(editPrice) || 0),
        isActive: editIsActive,
        options: cleanedOptions,
        quantityOnHand: Math.max(0, Number(editOnHand) || 0),
        reorderPoint: Math.max(0, Number(editReorderPoint) || 0),
      });
    },
    onSuccess: () => {
      toast("Đã cập nhật biến thể SKU", "success");
      setEditingSku(null);
      invalidateCatalog();
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật SKU thất bại",
        "error",
      ),
  });

  const deleteSkuMutation = useMutation({
    mutationFn: () => {
      if (!deletingSku) throw new Error("Không xác định SKU cần xóa");
      return catalogApi.deleteSku(productId, deletingSku.skuId, hardDelete);
    },
    onSuccess: () => {
      toast(
        hardDelete ? "Đã xóa vĩnh viễn SKU" : "Đã chuyển SKU sang tạm ngưng",
        "success",
      );
      setDeletingSku(null);
      setHardDelete(false);
      invalidateCatalog();
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa SKU thất bại", "error"),
  });

  const columns = React.useMemo<ColumnDef<ProductSkuItem, unknown>[]>(() => {
    const base: ColumnDef<ProductSkuItem, unknown>[] = [
      {
        accessorKey: "skuCode",
        header: "Biến thể SKU",
        cell: ({ row }) => {
          const sku = row.original;
          const thumb = skuImageMap.get(sku.skuCode);
          return (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={!canEdit}
                onClick={(e) => {
                  e.stopPropagation();
                  if (canEdit) openImagePicker(sku.skuCode);
                }}
                title={
                  canEdit
                    ? `Chọn / tải ảnh đại diện cho ${sku.skuCode}`
                    : sku.skuCode
                }
                className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle transition-all ${
                  canEdit
                    ? "cursor-pointer hover:ring-2 hover:ring-primary/50"
                    : "cursor-default"
                }`}
              >
                {thumb ? (
                  <img
                    src={resolveAssetUrl(thumb)}
                    alt={sku.skuCode}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon
                    className="h-4 w-4 text-foreground-subtle"
                    aria-hidden="true"
                  />
                )}
              </button>
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-primary-ink">
                  {sku.skuCode}
                </div>
                <div className="truncate text-xs text-foreground-muted">
                  {(sku.options ?? []).length > 0
                    ? (sku.options ?? [])
                        .map((o) => `${o.attributeName}: ${o.value}`)
                        .join(" · ")
                    : "Mặc định"}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "priceMinor",
        header: "Giá bán",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
            {formatCurrency(row.original.priceMinor)}
          </span>
        ),
      },
      {
        accessorKey: "quantityOnHand",
        header: "Tồn kho",
        cell: ({ row }) => {
          const sku = row.original;
          return (
            <div className="font-mono text-xs tabular-nums">
              <div className="font-medium text-foreground">
                Khả dụng: {sku.available}
              </div>
              <div className="text-[11px] text-foreground-subtle">
                Tồn {sku.quantityOnHand}
                {sku.quantityReserved > 0
                  ? ` · Giữ ${sku.quantityReserved}`
                  : ""}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
            {row.original.isActive ? "Đang bán" : "Tạm ngưng"}
          </Badge>
        ),
      },
    ];

    if (canEdit || canDelete) {
      base.push({
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => {
          const sku = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              {canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Chọn ảnh cho SKU ${sku.skuCode}`}
                  title="Chọn / tải ảnh đại diện"
                  onClick={(e) => {
                    e.stopPropagation();
                    openImagePicker(sku.skuCode);
                  }}
                >
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
              {canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Sửa SKU ${sku.skuCode}`}
                  title="Sửa biến thể SKU"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(sku);
                  }}
                >
                  <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
              {canDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Xóa SKU ${sku.skuCode}`}
                  title="Xóa biến thể SKU"
                  className="text-danger hover:text-danger"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHardDelete(false);
                    setDeletingSku(sku);
                  }}
                >
                  <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
            </div>
          );
        },
      });
    }

    return base;
  }, [canEdit, canDelete, openEditModal, openImagePicker, skuImageMap]);

  return (
    <>
      <DataView.Root
        maxHeight
        data={skus}
        columns={columns}
        initialPageSize={10}
      >
        <DataView.Header title={`Biến thể SKU (${skus.length})`} />
        <DataView.Toolbar searchPlaceholder="Tìm theo mã SKU...">
          {canEdit && (
            <Button
              type="button"
              variant="outline"
              size="md"
              className="text-xs"
              onClick={() => setAddSkuModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Thêm SKU
            </Button>
          )}
        </DataView.Toolbar>
        <DataView.FilterChips />
        <DataView.Content<ProductSkuItem>
          emptyMessage="Sản phẩm chưa có biến thể SKU nào."
          renderCard={(sku) => {
              const thumb = skuImageMap.get(sku.skuCode);
              return (
                <div className="space-y-2.5 rounded-md bg-surface-subtle p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface">
                        {thumb ? (
                          <img
                            src={resolveAssetUrl(thumb)}
                            alt={sku.skuCode}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon
                            className="h-4 w-4 text-foreground-subtle"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-semibold text-primary-ink">
                          {sku.skuCode}
                        </div>
                        <div className="truncate text-xs text-foreground-muted">
                          {(sku.options ?? []).length > 0
                            ? (sku.options ?? [])
                                .map((o) => `${o.attributeName}: ${o.value}`)
                                .join(" · ")
                            : "Mặc định"}
                        </div>
                      </div>
                    </div>
                    <Badge dot variant={sku.isActive ? "success" : "neutral"}>
                      {sku.isActive ? "Đang bán" : "Tạm ngưng"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="font-mono">
                      <span className="font-semibold text-foreground tabular-nums">
                        {formatCurrency(sku.priceMinor)}
                      </span>
                      <span className="ml-2 text-foreground-subtle tabular-nums">
                        Khả dụng: {sku.available} (Tồn {sku.quantityOnHand})
                      </span>
                    </div>
                    {(canEdit || canDelete) && (
                      <div className="flex items-center gap-1">
                        {canEdit && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Chọn ảnh cho SKU ${sku.skuCode}`}
                            onClick={() => openImagePicker(sku.skuCode)}
                          >
                            <Images className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        )}
                        {canEdit && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Sửa SKU ${sku.skuCode}`}
                            onClick={() => openEditModal(sku)}
                          >
                            <PencilSimple
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Xóa SKU ${sku.skuCode}`}
                            className="text-danger hover:text-danger"
                            onClick={() => {
                              setHardDelete(false);
                              setDeletingSku(sku);
                            }}
                          >
                            <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            }}
        />
        <DataView.Pagination />
      </DataView.Root>

      {/* Add SKU Dialog */}
      <Dialog open={addSkuModalOpen} onOpenChange={setAddSkuModalOpen}>
        <DialogContent title="Thêm biến thể SKU" className="max-w-3xl">
          <div className="space-y-4">
            <div className="inline-flex gap-1 rounded-xl bg-surface-subtle p-1">
              <button
                type="button"
                onClick={() => setAddSkuTab("matrix")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  addSkuTab === "matrix"
                    ? "bg-surface font-semibold text-primary-ink shadow-sm"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                Tạo hàng loạt (Ma trận)
              </button>
              <button
                type="button"
                onClick={() => setAddSkuTab("single")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  addSkuTab === "single"
                    ? "bg-surface font-semibold text-primary-ink shadow-sm"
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
                className="space-y-3.5 rounded-xl bg-surface-subtle p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Mã SKU *</Label>
                    <Input
                      required
                      maxLength={64}
                      value={newSkuCode}
                      onChange={(e) => setNewSkuCode(e.target.value)}
                      placeholder="VD: AT-BLK-L"
                      className="bg-surface font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Giá bán (VNĐ) *</Label>
                    <Input
                      type="number"
                      min={0}
                      required
                      value={newSkuPrice}
                      onChange={(e) => setNewSkuPrice(e.target.value)}
                      placeholder="299000"
                      className="bg-surface font-mono"
                    />
                  </div>
                </div>
                {variantAttributes.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Thuộc tính (tùy chọn)</Label>
                      <Select
                        value={optAttrId || "__none__"}
                        onValueChange={(v) =>
                          setOptAttrId(v === "__none__" ? "" : v)
                        }
                      >
                        <SelectTrigger className="w-full bg-surface">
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
                    <div className="space-y-1.5">
                      <Label>Giá trị thuộc tính</Label>
                      <Input
                        value={optVal}
                        onChange={(e) => setOptVal(e.target.value)}
                        placeholder="VD: Đen, L..."
                        className="bg-surface"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle">
                      {newSkuImageUrl ? (
                        <img
                          src={resolveAssetUrl(newSkuImageUrl)}
                          alt="Ảnh đại diện SKU"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon
                          className="h-4 w-4 text-foreground-subtle"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="text-xs">
                      <div className="font-medium text-foreground">
                        Ảnh đại diện SKU
                      </div>
                      <div className="text-[11px] text-foreground-subtle">
                        {newSkuImageUrl ? "Đã chọn 1 ảnh" : "Tùy chọn (1 ảnh)"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {newSkuImageUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setNewSkuImageUrl(null)}
                      >
                        Gỡ ảnh
                      </Button>
                    )}
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-medium hover:bg-surface-hover">
                      <UploadSimple className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploadingNewSkuImg
                        ? "Đang tải..."
                        : newSkuImageUrl
                          ? "Đổi ảnh"
                          : "Tải ảnh"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingNewSkuImg}
                        onChange={(e) => {
                          void handleUploadNewSkuImage(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>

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

      {/* Edit SKU Dialog */}
      <Dialog
        open={editingSku !== null}
        onOpenChange={(open) => {
          if (!open) setEditingSku(null);
        }}
      >
        <DialogContent
          title={
            editingSku ? `Sửa biến thể ${editingSku.skuCode}` : "Sửa biến thể"
          }
          className="max-w-lg"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editSkuCode.trim()) {
                toast("Mã SKU không được để trống", "error");
                return;
              }
              updateSkuMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Mã SKU *</Label>
                <Input
                  required
                  maxLength={64}
                  value={editSkuCode}
                  onChange={(e) => setEditSkuCode(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Giá bán (VNĐ) *</Label>
                <Input
                  type="number"
                  min={0}
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Số lượng tồn kho</Label>
                <Input
                  type="number"
                  min={0}
                  value={editOnHand}
                  onChange={(e) => setEditOnHand(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Ngưỡng cảnh báo nhập</Label>
                <Input
                  type="number"
                  min={0}
                  value={editReorderPoint}
                  onChange={(e) => setEditReorderPoint(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            {variantAttributes.length > 0 && (
              <div className="space-y-2.5 rounded-xl bg-surface-subtle p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Thuộc tính biến thể
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditOptions((prev) => [
                        ...prev,
                        { attributeId: "", value: "" },
                      ])
                    }
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Thêm thuộc tính
                  </Button>
                </div>

                {editOptions.length === 0 ? (
                  <p className="text-xs text-foreground-subtle">
                    Chưa gán thuộc tính (biến thể mặc định).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {editOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="flex-1">
                          <Select
                            value={opt.attributeId || "__none__"}
                            onValueChange={(v) =>
                              setEditOptions((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? {
                                        ...row,
                                        attributeId: v === "__none__" ? "" : v,
                                      }
                                    : row,
                                ),
                              )
                            }
                          >
                            <SelectTrigger className="w-full bg-surface">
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
                        <Input
                          className="flex-1 bg-surface"
                          placeholder="Giá trị (VD: Đen, L...)"
                          value={opt.value}
                          onChange={(e) =>
                            setEditOptions((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, value: e.target.value }
                                  : row,
                              ),
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Xóa thuộc tính"
                          onClick={() =>
                            setEditOptions((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {editingSku &&
              (() => {
                const currentThumb = skuImageMap.get(editingSku.skuCode);
                return (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface">
                        {currentThumb ? (
                          <img
                            src={resolveAssetUrl(currentThumb)}
                            alt={editingSku.skuCode}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon
                            className="h-4 w-4 text-foreground-subtle"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-foreground">
                          Ảnh đại diện SKU
                        </div>
                        <div className="text-[11px] text-foreground-subtle">
                          {currentThumb
                            ? "Mỗi SKU gắn 1 ảnh đại diện"
                            : "Chưa chọn ảnh đại diện"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {currentThumb && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={upsertImagesMutation.isPending}
                          onClick={() =>
                            handleClearSkuImage(editingSku.skuCode)
                          }
                        >
                          Gỡ ảnh
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openImagePicker(editingSku.skuCode)}
                      >
                        <Images className="h-3.5 w-3.5" aria-hidden="true" />
                        {currentThumb ? "Đổi ảnh" : "Chọn ảnh"}
                      </Button>
                    </div>
                  </div>
                );
              })()}

            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <Checkbox
                checked={editIsActive}
                onCheckedChange={setEditIsActive}
              />
              <span>Đang mở bán (Active)</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={updateSkuMutation.isPending}
                onClick={() => setEditingSku(null)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                size="sm"
                disabled={updateSkuMutation.isPending}
              >
                {updateSkuMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Single-Select SKU Image Picker Dialog */}
      <Dialog
        open={imagePickerSkuCode !== null}
        onOpenChange={(open) => {
          if (!open) setImagePickerSkuCode(null);
        }}
      >
        <DialogContent
          title={
            imagePickerSkuCode
              ? `Chọn ảnh đại diện cho SKU ${imagePickerSkuCode}`
              : "Chọn ảnh đại diện cho SKU"
          }
          description="Chọn 1 ảnh từ thư viện sản phẩm (có thể dùng chung cho nhiều SKU cùng màu) hoặc tải ảnh mới từ máy."
          className="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-foreground-muted">
                <span>
                  {pickerSelectedUrl
                    ? "Đã chọn 1 ảnh đại diện"
                    : "Chưa chọn ảnh đại diện"}
                </span>
                {pickerSelectedUrl && (
                  <button
                    type="button"
                    onClick={() => setPickerSelectedUrl(null)}
                    className="cursor-pointer font-medium text-danger hover:underline"
                  >
                    Bỏ chọn
                  </button>
                )}
              </div>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
                <UploadSimple className="h-3.5 w-3.5" aria-hidden="true" />
                {pickerUploading ? "Đang tải..." : "Tải ảnh mới từ máy"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={pickerUploading || upsertImagesMutation.isPending}
                  onChange={(e) => {
                    void handlePickerUpload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            {(() => {
              const allCandidateUrls = Array.from(
                new Set([...productLibraryUrls, ...pickerUploadedUrls]),
              );
              if (allCandidateUrls.length === 0) {
                return (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-subtle py-10 text-xs text-foreground-subtle">
                    <ImageIcon className="h-6 w-6" aria-hidden="true" />
                    <span>
                      Thư viện ảnh sản phẩm đang trống. Hãy tải ảnh mới từ máy.
                    </span>
                  </div>
                );
              }
              return (
                <div className="grid max-h-[52vh] grid-cols-3 gap-2.5 overflow-y-auto p-1 sm:grid-cols-4">
                  {allCandidateUrls.map((url) => {
                    const isSelected = pickerSelectedUrl === url;
                    return (
                      <div
                        key={url}
                        onClick={() => handleTogglePickerUrl(url)}
                        className={`group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-surface-subtle transition-all ${
                          isSelected
                            ? "ring-2 ring-primary"
                            : "hover:opacity-90"
                        }`}
                      >
                        <img
                          src={resolveAssetUrl(url)}
                          alt={imagePickerSkuCode ?? "SKU"}
                          className="h-full w-full object-cover"
                        />

                        <div
                          className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px] transition-colors ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-surface/85 text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3" weight="bold" aria-hidden="true" />
                        </div>

                        {isSelected && (
                          <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                            Đang chọn
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={upsertImagesMutation.isPending}
                onClick={() => setImagePickerSkuCode(null)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="cta"
                size="sm"
                disabled={upsertImagesMutation.isPending || pickerUploading}
                onClick={handleSavePickerImages}
              >
                {upsertImagesMutation.isPending
                  ? "Đang lưu..."
                  : "Lưu ảnh SKU"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete SKU Dialog */}
      <Dialog
        open={deletingSku !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingSku(null);
            setHardDelete(false);
          }
        }}
      >
        <DialogContent
          title="Xác nhận xóa biến thể SKU"
          description={
            deletingSku
              ? `Thao tác trên mã SKU "${deletingSku.skuCode}". Mặc định sẽ chuyển sang trạng thái Tạm ngưng để giữ toàn vẹn lịch sử đơn hàng.`
              : ""
          }
        >
          <div className="space-y-4">
            <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-danger-bg p-3 text-xs text-foreground">
              <Checkbox
                checked={hardDelete}
                onCheckedChange={setHardDelete}
                className="mt-0.5 bg-surface"
              />
              <span>
                <strong className="text-danger">Xóa vĩnh viễn</strong> khỏi cơ
                sở dữ liệu (không thể hoàn tác, chỉ áp dụng khi SKU chưa phát
                sinh đơn hàng).
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleteSkuMutation.isPending}
                onClick={() => {
                  setDeletingSku(null);
                  setHardDelete(false);
                }}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={deleteSkuMutation.isPending}
                onClick={() => deleteSkuMutation.mutate()}
              >
                {deleteSkuMutation.isPending
                  ? "Đang xử lý..."
                  : hardDelete
                    ? "Xóa vĩnh viễn"
                    : "Tạm ngưng SKU"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
