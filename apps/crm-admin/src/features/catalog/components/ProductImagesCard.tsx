import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Image as ImageIcon,
  Star,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { catalogApi, type ProductDetailDto } from "../api";
import { resolveAssetUrl } from "@/lib/format";
import { toast } from "@/lib/toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface ProductImagesCardProps {
  productId: number;
  productName: string;
  images: ProductDetailDto["images"];
  canEdit: boolean;
}

interface GroupedLibraryImage {
  url: string;
  isGeneralPrimary: boolean;
  skuCodes: string[];
}

export function ProductImagesCard({
  productId,
  productName,
  images,
  canEdit,
}: ProductImagesCardProps) {
  const queryClient = useQueryClient();
  const [uploadingImages, setUploadingImages] = React.useState(false);

  const libraryImages = React.useMemo<GroupedLibraryImage[]>(() => {
    const map = new Map<string, GroupedLibraryImage>();
    for (const img of images) {
      let entry = map.get(img.url);
      if (!entry) {
        entry = {
          url: img.url,
          isGeneralPrimary: false,
          skuCodes: [],
        };
        map.set(img.url, entry);
      }
      if (!img.skuCode && img.isPrimary) {
        entry.isGeneralPrimary = true;
      }
      if (img.skuCode && !entry.skuCodes.includes(img.skuCode)) {
        entry.skuCodes.push(img.skuCode);
      }
    }
    return Array.from(map.values());
  }, [images]);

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
      toast("Đã cập nhật thư viện ảnh sản phẩm", "success");
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "product-detail", productId],
      });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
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
      const current = images.map((img, idx) => ({
        url: img.url,
        isPrimary: img.isPrimary,
        sortOrder: idx,
        skuCode: img.skuCode ?? null,
      }));
      const hasGeneralPrimary = current.some(
        (i) => i.isPrimary && !i.skuCode,
      );
      const added = uploaded
        .filter((u) => Boolean(u.url))
        .map((u, idx) => ({
          url: u.url,
          isPrimary: !hasGeneralPrimary && idx === 0,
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

  const handleSetProductPrimary = (targetUrl: string) => {
    const hasGeneralRecordForTarget = images.some(
      (item) => !item.skuCode && item.url === targetUrl,
    );
    const next = images.map((item, idx) => ({
      url: item.url,
      isPrimary: !item.skuCode ? item.url === targetUrl : item.isPrimary,
      sortOrder: idx,
      skuCode: item.skuCode ?? null,
    }));
    if (!hasGeneralRecordForTarget) {
      next.push({
        url: targetUrl,
        isPrimary: true,
        sortOrder: next.length,
        skuCode: null,
      });
    }
    upsertImagesMutation.mutate(next);
  };

  const handleDeleteUrl = (targetUrl: string) => {
    const remaining = images.filter((item) => item.url !== targetUrl);

    const scopesMissingPrimary = new Set<string | null>();
    for (const removed of images.filter((item) => item.url === targetUrl)) {
      if (removed.isPrimary) {
        const scopeKey = removed.skuCode ?? null;
        const stillHas = remaining.some(
          (r) => (r.skuCode ?? null) === scopeKey && r.isPrimary,
        );
        if (!stillHas) {
          scopesMissingPrimary.add(scopeKey);
        }
      }
    }

    const promotedScopes = new Set<string | null>();
    upsertImagesMutation.mutate(
      remaining.map((item, idx) => {
        const scopeKey = item.skuCode ?? null;
        let nextPrimary = item.isPrimary;
        if (
          scopesMissingPrimary.has(scopeKey) &&
          !promotedScopes.has(scopeKey)
        ) {
          nextPrimary = true;
          promotedScopes.add(scopeKey);
        }
        return {
          url: item.url,
          isPrimary: nextPrimary,
          sortOrder: idx,
          skuCode: item.skuCode ?? null,
        };
      }),
    );
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Thư viện ảnh sản phẩm ({libraryImages.length})</CardTitle>
          <CardDescription>
            Tải nhiều ảnh tại đây, sau đó chọn 1 ảnh đại diện cho từng biến thể
            SKU bên dưới
          </CardDescription>
        </div>
        {canEdit && (
          <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-hover">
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
              onChange={(e) => {
                void handleUploadImages(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </CardHeader>
      <CardContent>
        {libraryImages.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {libraryImages.map((img) => (
              <div
                key={img.url}
                className={`flex flex-col overflow-hidden rounded-xl bg-surface-subtle transition-all ${
                  img.isGeneralPrimary ? "ring-2 ring-primary" : ""
                }`}
              >
                <div className="group relative aspect-[3/4] overflow-hidden bg-surface-subtle">
                  {img.isGeneralPrimary && (
                    <span className="absolute left-2 top-2 z-10 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      Ảnh chính
                    </span>
                  )}
                  <img
                    src={resolveAssetUrl(img.url)}
                    alt={productName}
                    className="h-full w-full object-cover"
                  />
                  {canEdit && (
                    <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        disabled={upsertImagesMutation.isPending}
                        onClick={() => handleSetProductPrimary(img.url)}
                        title="Đặt làm ảnh chính sản phẩm"
                        className={`cursor-pointer rounded-md px-1.5 py-1 text-[10px] font-medium shadow-sm ${
                          img.isGeneralPrimary
                            ? "bg-primary text-primary-foreground"
                            : "bg-surface/95 text-foreground-muted hover:text-foreground"
                        }`}
                      >
                        <Star
                          className="inline h-3 w-3"
                          weight={img.isGeneralPrimary ? "fill" : "regular"}
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        disabled={upsertImagesMutation.isPending}
                        onClick={() => handleDeleteUrl(img.url)}
                        aria-label="Xóa ảnh khỏi sản phẩm"
                        title="Xóa ảnh khỏi sản phẩm"
                        className="cursor-pointer rounded-md bg-surface/95 p-1 text-danger shadow-sm hover:bg-danger-bg"
                      >
                        <Trash className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {img.skuCodes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 px-2 py-1.5">
                    {img.skuCodes.slice(0, 2).map((code) => (
                      <span
                        key={code}
                        className="max-w-[88px] truncate rounded-full bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground-muted"
                        title={code}
                      >
                        {code}
                      </span>
                    ))}
                    {img.skuCodes.length > 2 && (
                      <span className="text-[10px] font-medium text-foreground-subtle">
                        +{img.skuCodes.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-subtle/60 py-10 text-xs text-foreground-subtle">
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
            <span>Chưa có hình ảnh nào cho sản phẩm này.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
