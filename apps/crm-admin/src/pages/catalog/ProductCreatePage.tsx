import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Image as ImageIcon,
  Plus,
  Star,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import {
  catalogApi,
  VariantMatrixGenerator,
  type GeneratedSkuRow,
} from "@/features/catalog";
import { resolveAssetUrl, slugify } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StickyPageBar } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DraftImage {
  url: string;
  isPrimary: boolean;
  skuCode: string | null;
}

const GENERAL_SCOPE = "__general__";

export function ProductCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [brandId, setBrandId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [status, setStatus] = React.useState("1");

  const [images, setImages] = React.useState<DraftImage[]>([]);
  const [uploading, setUploading] = React.useState(false);

  const [skus, setSkus] = React.useState<GeneratedSkuRow[]>([
    { skuCode: "", priceMinor: 299000, isActive: true, options: [] },
  ]);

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

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await catalogApi.uploadTempImages(Array.from(fileList));
      setImages((prev) => {
        const hasPrimary = prev.some((i) => i.isPrimary && !i.skuCode);
        const added = uploaded
          .filter((u) => Boolean(u.url))
          .map((u, idx) => ({
            url: u.url,
            isPrimary: !hasPrimary && idx === 0,
            skuCode: null,
          }));
        return [...prev, ...added];
      });
      toast(`Đã tải lên ${uploaded.length} ảnh`, "success");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Upload ảnh thất bại",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: () =>
      catalogApi.createProduct({
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
        status: Number(status),
        brandId: brandId ? Number(brandId) : null,
        categoryIds: categoryId ? [Number(categoryId)] : [],
        skus: skus
          .filter((s) => s.skuCode.trim())
          .map((s) => ({
            skuCode: s.skuCode.trim().toUpperCase(),
            priceMinor: Math.max(0, Number(s.priceMinor) || 0),
            isActive: s.isActive,
            options: s.options.map((o) => ({
              attributeId: o.attributeId,
              value: o.value,
            })),
          })),
        images: images.map((img, idx) => {
          const validCodes = new Set(
            skus
              .map((s) => s.skuCode.trim().toUpperCase())
              .filter(Boolean),
          );
          const resolvedSkuCode =
            img.skuCode && validCodes.has(img.skuCode) ? img.skuCode : null;
          return {
            url: img.url,
            isPrimary: img.isPrimary,
            sortOrder: idx,
            skuCode: resolvedSkuCode,
          };
        }),
        attributes: [],
      }),
    onSuccess: (newProductId) => {
      toast("Đã tạo sản phẩm mới", "success");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
      navigate(`/catalog/products/${newProductId}`, { replace: true });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Tạo sản phẩm thất bại",
        "error",
      ),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast("Vui lòng nhập tên sản phẩm", "error");
      return;
    }
    const validSkus = skus.filter((s) => s.skuCode.trim());
    if (validSkus.length === 0) {
      toast("Cần ít nhất 1 mã SKU hợp lệ", "error");
      return;
    }
    createMutation.mutate();
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/catalog/products");
    }
  };

  const brands = brandsQuery.data?.items ?? [];
  const categories = categoriesQuery.data?.items ?? [];
  const variantAttributes = attributesQuery.data?.items ?? [];
  const defaultPrefix = slug ? slug.toUpperCase() : "SKU";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <StickyPageBar
        onBack={handleBack}
        title="Thêm sản phẩm mới"
        actions={
          <Button
            type="submit"
            variant="cta"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Đang tạo..." : "Tạo sản phẩm"}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8/12 */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Tên sản phẩm *</Label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="VD: Áo thun Cotton Compact"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Slug URL *</Label>
                  <Input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="ao-thun-cotton-compact"
                    className="font-mono text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Mô tả sản phẩm</Label>
                <Textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Chất liệu, form dáng, hướng dẫn bảo quản..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hình ảnh sản phẩm ({images.length})</CardTitle>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
                <UploadSimple className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? "Đang tải..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    void handleUpload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </CardHeader>
            <CardContent>
              {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-subtle/60 py-10 text-xs text-foreground-subtle">
                  <ImageIcon className="h-6 w-6" aria-hidden="true" />
                  <span>
                    Chưa có hình ảnh nào. Có thể chọn nhiều ảnh cùng lúc.
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {images.map((img, idx) => {
                    const validSkus = skus
                      .map((s) => ({
                        code: s.skuCode.trim().toUpperCase(),
                        opts: s.options.map((o) => o.value).join(" / "),
                      }))
                      .filter((s) => Boolean(s.code));
                    const currentSkuVal =
                      img.skuCode && validSkus.some((s) => s.code === img.skuCode)
                        ? img.skuCode
                        : GENERAL_SCOPE;
                    return (
                      <div
                        key={`${img.url}-${idx}`}
                        className={`flex flex-col overflow-hidden rounded-xl bg-surface-subtle ${
                          img.isPrimary ? "ring-2 ring-primary" : ""
                        }`}
                      >
                        <div className="group relative aspect-[3/4] overflow-hidden bg-surface-subtle">
                          <div className="absolute left-2 top-2 z-10 flex flex-wrap gap-1">
                            {img.isPrimary && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                                {img.skuCode ? "Chính (SKU)" : "Ảnh chính"}
                              </span>
                            )}
                            {img.skuCode && (
                              <span className="max-w-[100px] truncate rounded-full bg-surface/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-sm">
                                {img.skuCode}
                              </span>
                            )}
                          </div>
                          <img
                            src={resolveAssetUrl(img.url)}
                            alt={`Ảnh ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setImages((prev) => {
                                  const targetScope =
                                    prev[idx]?.skuCode ?? null;
                                  return prev.map((item, i) => ({
                                    ...item,
                                    isPrimary:
                                      (item.skuCode ?? null) === targetScope
                                        ? i === idx
                                        : item.isPrimary,
                                  }));
                                })
                              }
                              title={
                                img.skuCode
                                  ? `Đặt làm ảnh chính cho ${img.skuCode}`
                                  : "Đặt làm ảnh chính sản phẩm"
                              }
                              className={`cursor-pointer rounded-md px-1.5 py-1 text-[10px] font-medium shadow-sm ${
                                img.isPrimary
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-surface/95 text-foreground-muted hover:text-foreground"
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
                              onClick={() =>
                                setImages((prev) =>
                                  prev.filter((_, i) => i !== idx),
                                )
                              }
                              aria-label="Xóa ảnh"
                              className="cursor-pointer rounded-md bg-surface/95 p-1 text-danger shadow-sm hover:bg-danger-bg"
                            >
                              <Trash className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {validSkus.length > 0 && (
                          <div className="p-1.5">
                            <Select
                              value={currentSkuVal}
                              onValueChange={(v) => {
                                const nextSkuCode =
                                  v === GENERAL_SCOPE ? null : v;
                                setImages((prev) => {
                                  const targetHasPrimary = prev.some(
                                    (it, i) =>
                                      i !== idx &&
                                      it.isPrimary &&
                                      (it.skuCode ?? null) === nextSkuCode,
                                  );
                                  return prev.map((it, i) =>
                                    i === idx
                                      ? {
                                          ...it,
                                          skuCode: nextSkuCode,
                                          isPrimary: targetHasPrimary
                                            ? false
                                            : it.isPrimary,
                                        }
                                      : it,
                                  );
                                });
                              }}
                            >
                              <SelectTrigger className="h-7 bg-surface px-2 text-[11px]">
                                <SelectValue placeholder="Ảnh chung SP" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={GENERAL_SCOPE}>
                                  Ảnh chung sản phẩm
                                </SelectItem>
                                {validSkus.map((s) => (
                                  <SelectItem key={s.code} value={s.code}>
                                    <span className="font-mono text-[11px]">
                                      {s.code}
                                    </span>
                                    {s.opts ? ` (${s.opts})` : ""}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Biến thể SKU ({skus.length})</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setSkus((prev) => [
                    ...prev,
                    {
                      skuCode: "",
                      priceMinor: 299000,
                      isActive: true,
                      options: [],
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Thêm 1 SKU lẻ
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <VariantMatrixGenerator
                variantAttributes={variantAttributes}
                defaultPrefix={defaultPrefix}
                onGenerate={(generated) => {
                  setSkus(generated);
                  toast(`Đã sinh ${generated.length} tổ hợp biến thể`, "success");
                }}
              />

              <div className="space-y-2">
                {skus.map((sku, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-subtle p-3 text-xs"
                  >
                    <div className="min-w-[140px] flex-1">
                      <Input
                        required
                        maxLength={64}
                        value={sku.skuCode}
                        onChange={(e) =>
                          setSkus((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, skuCode: e.target.value }
                                : item,
                            ),
                          )
                        }
                        placeholder="Mã SKU (VD: AT-DEN-M)"
                        className="h-8 bg-surface font-mono text-xs uppercase"
                      />
                    </div>
                    {sku.options.length > 0 && (
                      <div className="min-w-[120px] text-foreground-muted">
                        {sku.options
                          .map((o) => `${o.attributeName}: ${o.value}`)
                          .join(" · ")}
                      </div>
                    )}
                    <div className="w-32">
                      <Input
                        type="number"
                        min={0}
                        required
                        value={sku.priceMinor}
                        onChange={(e) =>
                          setSkus((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    priceMinor: Number(e.target.value) || 0,
                                  }
                                : item,
                            ),
                          )
                        }
                        className="h-8 bg-surface font-mono text-xs"
                      />
                    </div>
                    <label className="flex cursor-pointer items-center gap-1.5 text-foreground-muted">
                      <Checkbox
                        checked={sku.isActive}
                        onCheckedChange={(checked) =>
                          setSkus((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, isActive: checked }
                                : item,
                            ),
                          )
                        }
                      />
                      Bật
                    </label>
                    {skus.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Xóa SKU"
                        onClick={() =>
                          setSkus((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash
                          className="h-3.5 w-3.5 text-danger"
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 4/12 Sticky Sidebar */}
        <div className="order-first space-y-5 lg:order-none lg:col-span-4 lg:sticky lg:top-16 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Phân loại & Trạng thái</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Trạng thái hiển thị</Label>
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
              <div className="space-y-1.5">
                <Label>Thương hiệu</Label>
                <Combobox
                  allowClear
                  value={brandId}
                  onChange={(v) => setBrandId(v)}
                  placeholder="-- Chọn thương hiệu --"
                  searchPlaceholder="Tìm thương hiệu..."
                  options={brands.map((b) => ({
                    value: String(b.brandId),
                    label: b.name,
                  }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Danh mục chính</Label>
                <Combobox
                  allowClear
                  value={categoryId}
                  onChange={(v) => setCategoryId(v)}
                  placeholder="-- Chọn danh mục --"
                  searchPlaceholder="Tìm danh mục..."
                  options={categories.map((c) => ({
                    value: String(c.categoryId),
                    label: c.name,
                  }))}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
