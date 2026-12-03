import { Link } from "react-router-dom";
import { Trash } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { formatVND } from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import { toast } from "@/lib/toast";
import { useWishlistStore } from "../store";

export function WishlistGrid() {
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => {
        const productHref = `/product/${item.slug}-${item.productId}`;
        const hasDiscount =
          typeof item.compareAtPrice === "number" &&
          item.compareAtPrice > item.minPrice;
        const discountPct = hasDiscount
          ? Math.round(
              ((item.compareAtPrice! - item.minPrice) / item.compareAtPrice!) *
                100
            )
          : 0;

        return (
          <article key={item.productId} className="group flex flex-col">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-subtle">
              <Link to={productHref} className="block h-full w-full">
                <img
                  src={buildImgSrc(item.imageUrl)}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-cover transition-opacity duration-300"
                />
                {item.hoverImageUrl && (
                  <img
                    src={buildImgSrc(item.hoverImageUrl)}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                )}
              </Link>

              <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
                {item.inStock === false ? (
                  <Badge variant="neutral" className="bg-surface/95">
                    Hết hàng
                  </Badge>
                ) : hasDiscount && discountPct > 0 ? (
                  <Badge variant="primary">-{discountPct}%</Badge>
                ) : null}
              </div>

              <button
                type="button"
                aria-label={`Bỏ ${item.name} khỏi danh sách yêu thích`}
                onClick={() => {
                  remove(item.productId);
                  toast.info(`Đã bỏ "${item.name}" khỏi yêu thích.`);
                }}
                className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-pill bg-surface/90 text-foreground-muted backdrop-blur-sm transition-colors hover:bg-surface hover:text-danger cursor-pointer"
              >
                <Trash className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-1">
              {item.brandName && (
                <p className="text-xs text-foreground-subtle">{item.brandName}</p>
              )}
              <Link
                to={productHref}
                className="line-clamp-1 text-sm font-medium text-foreground hover:underline"
              >
                {item.name}
              </Link>
              <div className="flex items-baseline gap-2 pt-0.5">
                <span className="price-text text-sm font-semibold text-foreground">
                  {formatVND(item.minPrice)}
                </span>
                {hasDiscount && (
                  <span className="price-text text-xs text-foreground-subtle line-through">
                    {formatVND(item.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
