import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import type { ProductImageItem } from "../types";

export interface ImageGalleryProps {
  images: ProductImageItem[];
  productName: string;
  activeSkuCode?: string | null;
}

export function ImageGallery({
  images,
  productName,
  activeSkuCode,
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!activeSkuCode || images.length === 0) return;
    const matchIdx = images.findIndex(
      (img) =>
        img.skuCode &&
        img.skuCode.toLowerCase() === activeSkuCode.toLowerCase()
    );
    if (matchIdx >= 0) {
      setActiveIndex(matchIdx);
    }
  }, [activeSkuCode, images]);

  const safeImages =
    images.length > 0
      ? images
      : [
          {
            imageId: 0,
            url: "",
            isPrimary: true,
            sortOrder: 0,
            skuCode: null,
          },
        ];

  const current = safeImages[activeIndex] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-surface-subtle">
        <img
          src={buildImgSrc(current?.url)}
          alt={productName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="h-full w-full object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-6">
          {safeImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={img.imageId || idx}
                type="button"
                aria-label={`Xem ảnh ${idx + 1}`}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative aspect-[3/4] overflow-hidden rounded-lg border bg-surface-subtle transition-all cursor-pointer",
                  isSelected
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border opacity-75 hover:opacity-100"
                )}
              >
                <img
                  src={buildImgSrc(img.url)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
