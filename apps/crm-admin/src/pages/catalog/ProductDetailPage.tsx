import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash } from "@phosphor-icons/react";
import {
  catalogApi,
  PRODUCT_STATUS_META,
  ProductImagesCard,
  ProductSkusCard,
} from "@/features/catalog";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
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
      void queryClient.invalidateQueries({ queryKey: ["catalog", "product-detail", productId] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Cập nhật sản phẩm thất bại", "error"),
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

  const statusMeta = PRODUCT_STATUS_META[p.status] ?? PRODUCT_STATUS_META[0];
  const brands = brandsQuery.data?.items ?? [];
  const categories = categoriesQuery.data?.items ?? [];
  const isDirty =
    name !== (p.name ?? "") ||
    slug !== (p.slug ?? "") ||
    description !== (p.description ?? "") ||
    brandId !== (p.brandId ? String(p.brandId) : "") ||
    categoryId !== (p.categoryIds?.[0] ? String(p.categoryIds[0]) : "") ||
    status !== String(p.status ?? 1);

  return (
    <div className="space-y-5">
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
              disabled={!isDirty || !name.trim() || !slug.trim() || updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ProductImagesCard
            productId={productId}
            productName={p.name}
            images={p.images ?? []}
            canEdit={canEdit}
          />
          <ProductSkusCard
            productId={productId}
            productSlug={p.slug}
            skus={p.skus ?? []}
            canEdit={canEdit}
          />
        </div>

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
                <Input disabled={!canEdit} value={name} onChange={(e) => setName(e.target.value)} />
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
                <Select disabled={!canEdit} value={status} onValueChange={setStatus}>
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
                  options={brands.map((b) => ({ value: String(b.brandId), label: b.name }))}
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
                  options={categories.map((c) => ({ value: String(c.categoryId), label: c.name }))}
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
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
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
