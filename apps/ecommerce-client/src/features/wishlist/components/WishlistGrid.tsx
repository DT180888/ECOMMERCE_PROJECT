import { Link } from "react-router-dom";
import { ShoppingBagOpen, Trash } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatVND } from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import { toast } from "@/lib/toast";
import { useWishlistStore } from "../store";

export function WishlistGrid() {
  const items = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4">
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
          <article
            key={item.productId}
            className="group card-lift flex flex-col overflow-hidden rounded-lg border border-border bg-surface p-3 shadow-card transition-colors hover:border-border-strong"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-md bg-surface">
              <Link to={productHref} className="block h-full w-full">
                <img
                  src={buildImgSrc(item.imageUrl)}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="photo-zoom h-full w-full object-cover"
                />
              </Link>

              <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
                {item.inStock === false ? (
                  <Badge variant="neutral" className="bg-surface">
                    Hết hàng
                  </Badge>
                ) : hasDiscount && discountPct > 0 ? (
                  <Badge variant="danger">-{discountPct}%</Badge>
                ) : null}
              </div>

              <button
                type="button"
                aria-label={`Bỏ ${item.name} khỏi danh sách yêu thích`}
                onClick={() => {
                  remove(item.productId);
                  toast.info(`Đã bỏ "${item.name}" khỏi yêu thích.`);
                }}
                className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-pill border border-border bg-surface text-foreground-muted shadow-card transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <Trash className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-1 flex-col justify-between gap-2">
              <div>
                {item.brandName && (
                  <p className="truncate text-[11px] font-medium text-foreground-subtle">
                    {item.brandName}
                  </p>
                )}
                <Link
                  to={productHref}
                  className="line-clamp-2 min-h-[36px] text-[13px] font-medium leading-[1.38] text-foreground transition-colors hover:text-primary"
                >
                  {item.name}
                </Link>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="price-text text-sm font-bold text-primary">
                    {formatVND(item.minPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="price-text text-xs text-foreground-subtle line-through">
                      {formatVND(item.compareAtPrice)}
                    </span>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  asChild
                >
                  <Link to={productHref}>
                    <ShoppingBagOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Xem & Chọn mua
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
