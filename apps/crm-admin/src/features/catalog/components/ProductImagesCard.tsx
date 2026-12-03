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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface ProductImagesCardProps {
  productId: number;
  productName: string;
  images: ProductDetailDto["images"];
  canEdit: boolean;
}

export function ProductImagesCard({
  productId,
  productName,
  images,
  canEdit,
}: ProductImagesCardProps) {
  const queryClient = useQueryClient();
  const [uploadingImages, setUploadingImages] = React.useState(false);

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
      const current = images.map((img, idx) => ({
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

  return (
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
                  alt={productName}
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
                        const remaining = images.filter((_, i) => i !== idx);
                        const needsPrimary =
                          remaining.length > 0 &&
                          !remaining.some((r) => r.isPrimary);
                        upsertImagesMutation.mutate(
                          remaining.map((item, i) => ({
                            url: item.url,
                            isPrimary: needsPrimary ? i === 0 : item.isPrimary,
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
  );
}
