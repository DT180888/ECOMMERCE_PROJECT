import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Star,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { catalogApi, PRODUCT_STATUS_META } from "@/services/catalogApi";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { formatCurrency, resolveAssetUrl } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Combobox } from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StickyPageBar } from "@/components/ui/page-header";
import {
  VariantMatrixGenerator,
  type GeneratedSkuRow,
} from "@/components/catalog/VariantMatrixGenerator";

export function ProductDetailPage() {
  const { productId: rawId } = useParams<{ productId: string }>();
  const productId = Number(rawId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canEdit = hasPermission(PERMISSIONS.Products.Edit);
  const canDelete = hasPermission(PERMISSIONS.Products.Delete);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [brandId, setBrandId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [status, setStatus] = React.useState("1");

  const [newSkuCode, setNewSkuCode] = React.useState("");
  const [newSkuPrice, setNewSkuPrice] = React.useState("299000");
  const [optAttrId, setOptAttrId] = React.useState("");
  const [optVal, setOptVal] = React.useState("");
  const [uploadingImages, setUploadingImages] = React.useState(false);
  const [addSkuModalOpen, setAddSkuModalOpen] = React.useState(false);
  const [addSkuTab, setAddSkuTab] = React.useState<"matrix" | "single">(
    "matrix",
  );
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);

  const detailQuery = useQuery({
    queryKey: ["catalog", "product-detail", productId],
    queryFn: () => catalogApi.getProduct(productId),
    enabled: Number.isFinite(productId) && productId > 0,
  });

  const brandsQuery = useQuery({
    queryKey: ["catalog", "brands-all"],
    queryFn: () => catalogApi.listBrands({ page: 1, size: 100 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["catalog", "categories-all"],
    queryFn: () => catalogApi.listCategories({ page: 1, size: 100 }),
  });

  const attributesQuery = useQuery({
    queryKey: ["catalog", "attributes-variant"],
    queryFn: () =>
      catalogApi.listAttributes({ page: 1, size: 100, isVariant: true }),
  });

  React.useEffect(() => {
    if (detailQuery.data) {
      const p = detailQuery.data;
      setName(p.name ?? "");
      setSlug(p.slug ?? "");
      setDescription(p.description ?? "");
      setBrandId(p.brandId ? String(p.brandId) : "");
      setCategoryId(p.categoryIds?.[0] ? String(p.categoryIds[0]) : "");
      setStatus(String(p.status ?? 1));
    }
  }, [detailQuery.data]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const existingCats = detailQuery.data?.categoryIds ?? [];
      const secondaryCats = existingCats.slice(1);
      const nextCategoryIds = categoryId
        ? Array.from(new Set([Number(categoryId), ...secondaryCats]))
        : secondaryCats;
      return catalogApi.updateProduct(productId, {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
        status: Number(status),
        brandId: brandId ? Number(brandId) : null,
        categoryIds: nextCategoryIds,
      });
    },
    onSuccess: () => {
      toast("Đã cập nhật thông tin sản phẩm");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật sản phẩm thất bại",
        "error",
      ),
  });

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

  const deleteMutation = useMutation({
    mutationFn: () => catalogApi.deleteProduct(productId),
    onSuccess: () => {
      toast("Đã xóa sản phẩm");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      navigate("/catalog/products", { replace: true });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa sản phẩm thất bại", "error"),
  });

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
      toast("Đã cập nhật hình ảnh sản phẩm");
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật hình ảnh thất bại",
        "error",
      ),
  });

  const handleUploadImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingImages(true);
    try {
      const uploaded = await catalogApi.uploadTempImages(Array.from(fileList));
      const current = (detailQuery.data?.images ?? []).map((img, idx) => ({
        url: img.url,
        isPrimary: img.isPrimary,
        sortOrder: idx,
        skuCode: img.skuCode ?? null,
      }));
      const hasPrimary = current.some((i) => i.isPrimary);
      const added = uploaded
        .filter((u) => Boolean(u.url))
        .map((u, idx) => ({
          url: u.url,
          isPrimary: !hasPrimary && idx === 0,
          sortOrder: current.length + idx,
          skuCode: null,
        }));
      await upsertImagesMutation.mutateAsync([...current, ...added]);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Tải ảnh lên thất bại",
        "error",
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/catalog/products");
    }
  };

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-9 w-48 animate-pulse rounded-md bg-surface-subtle" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-lg border border-border bg-surface lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
        </div>
      </div>
    );
  }

  const p = detailQuery.data;
  if (detailQuery.isError || !p) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-foreground-subtle">
            {detailQuery.isError && detailQuery.error instanceof Error
              ? detailQuery.error.message
              : `Không tìm thấy sản phẩm #${rawId}.`}
          </CardContent>
        </Card>
      </div>
    );
  }

  const images = p.images ?? [];
  const skus = p.skus ?? [];

  const statusMeta = PRODUCT_STATUS_META[p.status] ?? PRODUCT_STATUS_META[0];
  const brands = brandsQuery.data?.items ?? [];
  const categories = categoriesQuery.data?.items ?? [];
  const variantAttributes = attributesQuery.data?.items ?? [];
  const isDirty =
    name !== (p.name ?? "") ||
    slug !== (p.slug ?? "") ||
    description !== (p.description ?? "") ||
    brandId !== (p.brandId ? String(p.brandId) : "") ||
    categoryId !== (p.categoryIds?.[0] ? String(p.categoryIds[0]) : "") ||
    status !== String(p.status ?? 1);

  return (
    <div className="space-y-5">
      {/* Top Detail Header */}
      <StickyPageBar
        onBack={handleBack}
        title={p.name}
        badges={
          <>
            <span className="font-mono text-xs text-foreground-subtle">
              #{p.productId}
            </span>
            <Badge dot variant={statusMeta.tone}>
              {statusMeta.label}
            </Badge>
            {isDirty && <Badge variant="warning">Chưa lưu</Badge>}
          </>
        }
        subtitle={<span className="font-mono">/{p.slug}</span>}
        actions={
          canEdit ? (
            <Button
              variant="primary"
              size="md"
              disabled={
                !isDirty ||
                !name.trim() ||
                !slug.trim() ||
                updateMutation.isPending
              }
              onClick={() => updateMutation.mutate()}
            >
              {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          ) : undefined
        }
      />

      {/* 2-Column Editorial Detail Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2/3: Media & SKUs */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Hình ảnh ({images.length})</CardTitle>
              {canEdit && (
                <label className="inline-flex h-9 sm:h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
                  <UploadSimple className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingImages || upsertImagesMutation.isPending
                    ? "Đang tải..."
                    : "Tải ảnh lên"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploadingImages || upsertImagesMutation.isPending}
                    onChange={(e) => void handleUploadImages(e.target.files)}
                  />
                </label>
              )}
            </CardHeader>
            <CardContent>
              {images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {images.map((img, idx) => (
                    <div
                      key={img.imageId}
                      className={`group relative aspect-[3/4] overflow-hidden rounded-md bg-surface-subtle ${
                        img.isPrimary
                          ? "border border-primary ring-1 ring-primary/30"
                          : "border border-border"
                      }`}
                    >
                      {img.isPrimary && (
                        <span className="absolute left-1.5 top-1.5 z-10 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          Ảnh chính
                        </span>
                      )}
                      <img
                        src={resolveAssetUrl(img.url)}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                      {canEdit && (
                        <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            disabled={upsertImagesMutation.isPending}
                            onClick={() =>
                              upsertImagesMutation.mutate(
                                images.map((item, i) => ({
                                  url: item.url,
                                  isPrimary: i === idx,
                                  sortOrder: i,
                                  skuCode: item.skuCode ?? null,
                                })),
                              )
                            }
                            title="Đặt làm ảnh chính"
                            className={`cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              img.isPrimary
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-surface text-foreground-muted"
                            }`}
                          >
                            <Star
                              className="inline h-3 w-3"
                              weight={img.isPrimary ? "fill" : "regular"}
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            disabled={upsertImagesMutation.isPending}
                            onClick={() => {
                              const remaining = images.filter(
                                (_, i) => i !== idx,
                              );
                              const needsPrimary =
                                remaining.length > 0 &&
                                !remaining.some((r) => r.isPrimary);
                              upsertImagesMutation.mutate(
                                remaining.map((item, i) => ({
                                  url: item.url,
                                  isPrimary: needsPrimary
                                    ? i === 0
                                    : item.isPrimary,
                                  sortOrder: i,
                                  skuCode: item.skuCode ?? null,
                                })),
                              );
                            }}
                            aria-label="Xóa ảnh"
                            className="cursor-pointer rounded border border-border bg-surface p-1 text-danger hover:bg-surface-hover"
                          >
                            <Trash className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border py-8 text-xs text-foreground-subtle">
                  <ImageIcon className="h-6 w-6" aria-hidden="true" />
                  <span>Chưa có hình ảnh nào cho sản phẩm này.</span>
                </div>
              )}
            </CardContent>
          </Card>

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
            <DialogContent
              title="Thêm biến thể SKU"
              className="max-w-3xl"
            >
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
                    defaultPrefix={(p.slug ?? "SKU").toUpperCase()}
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
                              <SelectItem value="__none__">-- Thuộc tính --</SelectItem>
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
        </div>

        {/* Right 1/3 Sticky Sidebar: Product Info & Taxonomy */}
        <div className="order-first space-y-5 lg:order-none lg:sticky lg:top-[72px] lg:self-start lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin sản phẩm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Tên sản phẩm
                </label>
                <Input
                  disabled={!canEdit}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Slug URL
                </label>
                <Input
                  disabled={!canEdit}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Mô tả sản phẩm
                </label>
                <Textarea
                  disabled={!canEdit}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Phân loại & Hiển thị</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Trạng thái
                </label>
                <Select
                  disabled={!canEdit}
                  value={status}
                  onValueChange={setStatus}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Đang bán</SelectItem>
                    <SelectItem value="0">Bản nháp</SelectItem>
                    <SelectItem value="2">Tạm ẩn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Thương hiệu
                </label>
                <Combobox
                  disabled={!canEdit}
                  allowClear
                  value={brandId}
                  onChange={(v) => setBrandId(v)}
                  placeholder="-- Trống --"
                  searchPlaceholder="Tìm thương hiệu..."
                  options={brands.map((b) => ({
                    value: String(b.brandId),
                    label: b.name,
                  }))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Danh mục
                </label>
                <Combobox
                  disabled={!canEdit}
                  allowClear
                  value={categoryId}
                  onChange={(v) => setCategoryId(v)}
                  placeholder="-- Trống --"
                  searchPlaceholder="Tìm danh mục..."
                  options={categories.map((c) => ({
                    value: String(c.categoryId),
                    label: c.name,
                  }))}
                />
              </div>
            </CardContent>
          </Card>

          {canDelete && (
            <Card>
              <CardHeader>
                <CardTitle>Thao tác khác</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-foreground-muted">
                  Xóa sản phẩm sẽ ẩn hoặc gỡ bỏ sản phẩm khỏi danh mục bán hàng.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full"
                  disabled={deleteMutation.isPending}
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                  {deleteMutation.isPending ? "Đang xóa..." : "Xóa sản phẩm"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent
          title="Xác nhận xóa sản phẩm"
          description={`Bạn có chắc muốn xóa sản phẩm "${p.name}"? Thao tác này sẽ ẩn hoặc gỡ bỏ sản phẩm khỏi danh mục bán hàng.`}
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => {
                setDeleteConfirmOpen(false);
                deleteMutation.mutate();
              }}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa sản phẩm"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
