import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash, UploadSimple } from "@phosphor-icons/react";
import {
  catalogApi,
  PRODUCT_STATUS_META,
  type AttributeDto,
  type BrandDto,
  type CategoryDto,
} from "@/services/catalogApi";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { formatCurrency, resolveAssetUrl, slugify } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";

export function ProductCreateDialog({
  open,
  onOpenChange,
  brands,
  categories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brands: BrandDto[];
  categories: CategoryDto[];
}) {
  const queryClient = useQueryClient();
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [brandId, setBrandId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [status, setStatus] = React.useState("1");
  const [skuCode, setSkuCode] = React.useState("");
  const [priceMinor, setPriceMinor] = React.useState("299000");
  const [imageUrl, setImageUrl] = React.useState("");
  const [uploading, setUploading] = React.useState(false);

  const createMutation = useMutation({
    mutationFn: () =>
      catalogApi.createProduct({
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
        status: Number(status),
        brandId: brandId ? Number(brandId) : null,
        categoryIds: categoryId ? [Number(categoryId)] : [],
        skus: [
          {
            skuCode: skuCode.trim().toUpperCase(),
            priceMinor: Math.max(0, Number(priceMinor) || 0),
            isActive: true,
            options: [],
          },
        ],
        images: imageUrl.trim()
          ? [{ url: imageUrl.trim(), isPrimary: true, sortOrder: 0 }]
          : [],
        attributes: [],
      }),
    onSuccess: () => {
      toast("Đã tạo sản phẩm mới");
      setName("");
      setSlug("");
      setDescription("");
      setSkuCode("");
      setImageUrl("");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Tạo sản phẩm thất bại", "error"),
  });

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await catalogApi.uploadTempImages([file]);
      if (res[0]?.url) {
        setImageUrl(res[0].url);
        toast("Đã tải ảnh sản phẩm");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload ảnh thất bại", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Thêm sản phẩm mới" className="max-w-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !skuCode.trim()) return;
            createMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Tên sản phẩm</label>
              <Input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="Áo thun Cotton Compact"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Slug</label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Thương hiệu</label>
              <Combobox
                portaled={false}
                allowClear
                value={brandId}
                onChange={(v) => setBrandId(v)}
                placeholder="-- Không chọn --"
                searchPlaceholder="Tìm thương hiệu..."
                options={brands.map((b) => ({
                  value: String(b.brandId),
                  label: b.name,
                }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Danh mục</label>
              <Combobox
                portaled={false}
                allowClear
                value={categoryId}
                onChange={(v) => setCategoryId(v)}
                placeholder="-- Không chọn --"
                searchPlaceholder="Tìm danh mục..."
                options={categories.map((c) => ({
                  value: String(c.categoryId),
                  label: c.name,
                }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Trạng thái</label>
              <Select value={status} onValueChange={setStatus}>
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Mã SKU khởi tạo</label>
              <Input
                required
                value={skuCode}
                onChange={(e) => setSkuCode(e.target.value)}
                placeholder="AT-COTTON-BLK-M"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Giá bán (VNĐ)</label>
              <Input
                type="number"
                min={0}
                required
                value={priceMinor}
                onChange={(e) => setPriceMinor(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Ảnh chính</label>
            <div className="flex items-center gap-2">
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/uploads/tmp/..."
              />
              <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
                <UploadSimple className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? "Đang tải..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => void handleUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Mô tả</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn sản phẩm..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="cta" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Đang tạo..." : "Tạo sản phẩm"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ProductInspectDrawer({
  productId,
  onClose,
  brands,
  categories,
  variantAttributes,
}: {
  productId: number | null;
  onClose: () => void;
  brands: BrandDto[];
  categories: CategoryDto[];
  variantAttributes: AttributeDto[];
}) {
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

  const detailQuery = useQuery({
    queryKey: ["catalog", "product-detail", productId],
    queryFn: () => catalogApi.getProduct(productId!),
    enabled: productId !== null,
  });

  React.useEffect(() => {
    if (detailQuery.data) {
      const p = detailQuery.data;
      setName(p.name);
      setSlug(p.slug);
      setDescription(p.description ?? "");
      setBrandId(p.brandId ? String(p.brandId) : "");
      setCategoryId(p.categoryIds[0] ? String(p.categoryIds[0]) : "");
      setStatus(String(p.status));
    }
  }, [detailQuery.data]);

  const updateMutation = useMutation({
    mutationFn: () =>
      catalogApi.updateProduct(productId!, {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
        status: Number(status),
        brandId: brandId ? Number(brandId) : null,
        categoryIds: categoryId ? [Number(categoryId)] : [],
      }),
    onSuccess: () => {
      toast("Đã cập nhật thông tin sản phẩm");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Cập nhật sản phẩm thất bại", "error"),
  });

  const addSkuMutation = useMutation({
    mutationFn: () =>
      catalogApi.createSku(productId!, {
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
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Thêm SKU thất bại", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => catalogApi.deleteProduct(productId!),
    onSuccess: () => {
      toast("Đã xóa sản phẩm");
      onClose();
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa sản phẩm thất bại", "error"),
  });

  const p = detailQuery.data;
  const statusMeta = PRODUCT_STATUS_META[p?.status ?? 1] ?? PRODUCT_STATUS_META[0];

  return (
    <Drawer
      open={productId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={p?.name ?? "Chi tiết sản phẩm"}
      subtitle={p ? `ID #${p.productId} · /${p.slug}` : undefined}
    >
      {detailQuery.isLoading || !p ? (
        <div className="py-12 text-center text-sm text-foreground-subtle">
          Đang tải chi tiết sản phẩm...
        </div>
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex items-center justify-between">
            <Badge dot variant={statusMeta.tone}>
              {statusMeta.label}
            </Badge>
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate()}
              >
                <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa sản phẩm
              </Button>
            )}
          </div>

          {p.images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {p.images.map((img) => (
                <img
                  key={img.imageId}
                  src={resolveAssetUrl(img.url)}
                  alt={p.name}
                  className="h-16 w-16 rounded-md border border-border object-cover"
                />
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate();
            }}
            className="space-y-3 rounded-lg border border-border bg-surface-subtle p-3.5"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
              Thông tin cơ bản
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium">Tên sản phẩm</label>
                <Input
                  disabled={!canEdit}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Slug</label>
                <Input
                  disabled={!canEdit}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Thương hiệu</label>
                <Combobox
                  portaled={false}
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
                <label className="mb-1 block text-xs font-medium">Danh mục</label>
                <Combobox
                  portaled={false}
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
              <div>
                <label className="mb-1 block text-xs font-medium">Trạng thái</label>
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
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Mô tả</label>
              <Textarea
                disabled={!canEdit}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            {canEdit && (
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Đang lưu..." : "Lưu thông tin"}
                </Button>
              </div>
            )}
          </form>

          {/* SKUs list & quick add */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
              Biến thể SKU ({p.skus.length})
            </div>
            <div className="space-y-2">
              {p.skus.map((sku) => (
                <div
                  key={sku.skuId}
                  className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-primary-ink">
                      {sku.skuCode}
                    </div>
                    <div className="text-xs text-foreground-muted">
                      {sku.options.length > 0
                        ? sku.options.map((o) => `${o.attributeName}: ${o.value}`).join(" · ")
                        : "Mặc định"}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-semibold text-foreground">
                      {formatCurrency(sku.priceMinor)}
                    </div>
                    <div className="text-foreground-subtle">
                      Khả dụng: {sku.available} (Tồn {sku.quantityOnHand})
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {canEdit && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSkuCode.trim()) return;
                  addSkuMutation.mutate();
                }}
                className="rounded-lg border border-border bg-surface-subtle p-3 space-y-2.5"
              >
                <div className="text-xs font-medium text-foreground">Thêm SKU mới</div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    required
                    value={newSkuCode}
                    onChange={(e) => setNewSkuCode(e.target.value)}
                    placeholder="Mã SKU (VD: AT-BLK-L)"
                  />
                  <Input
                    type="number"
                    min={0}
                    required
                    value={newSkuPrice}
                    onChange={(e) => setNewSkuPrice(e.target.value)}
                    placeholder="Giá (VNĐ)"
                  />
                </div>
                {variantAttributes.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={optAttrId || "__none__"}
                      onValueChange={(v) => setOptAttrId(v === "__none__" ? "" : v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- Thuộc tính biến thể --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">-- Thuộc tính biến thể --</SelectItem>
                        {variantAttributes.map((a) => (
                          <SelectItem key={a.attributeId} value={String(a.attributeId)}>
                            {a.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      value={optVal}
                      onChange={(e) => setOptVal(e.target.value)}
                      placeholder="Giá trị (VD: Đen, L)"
                    />
                  </div>
                )}
                <div className="flex justify-end">
                  <Button type="submit" size="sm" variant="cta" disabled={addSkuMutation.isPending}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Thêm SKU
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
