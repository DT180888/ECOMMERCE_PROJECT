import { useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Handbag, SpinnerGap } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { formatVND } from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import { toast } from "@/lib/toast";
import { http } from "@/lib/http";
import { useSmartCart } from "@/features/cart";
import { WishlistButton } from "@/features/wishlist";
import type { ProductDetailDto } from "@/features/product/types";
import type { ProductListItemDto } from "../types";

export interface ProductCardProps {
  product: ProductListItemDto;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { addItem } = useSmartCart();
  const [quickAdding, setQuickAdding] = useState(false);

  const productHref = `/product/${product.slug}-${product.productId}`;
  const isOutOfStock = product.skuCount <= 0;
  const activePromo = product.promotions?.[0] ?? null;

  const promoBadgeLabel = activePromo
    ? activePromo.type === 0
      ? `-${activePromo.value}%`
      : `-${formatVND(activePromo.value)}`
    : null;

  const handleQuickAdd = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    // Multiple SKUs: navigate to product detail so user picks variant
    if (product.skuCount > 1) {
      navigate(productHref);
      return;
    }

    setQuickAdding(true);
    try {
      const res = await http.get<ProductDetailDto>(
        `/api/v1/products/${product.productId}`
      );
      const detail = res.data;
      const singleSku = detail.skus.find((s) => s.isActive && s.available > 0);
      if (!singleSku) {
        toast.error("Sản phẩm này hiện đã hết hàng.");
        return;
      }

      const skuLabel =
        singleSku.options.length > 0
          ? singleSku.options.map((o) => o.value).join(" / ")
          : singleSku.skuCode;

      await addItem({
        skuId: singleSku.skuId,
        productId: detail.productId,
        productSlug: detail.slug,
        productName: detail.name,
        skuName: skuLabel,
        skuCode: singleSku.skuCode,
        imageUrl: detail.images[0]?.url ?? product.thumbnailUrl,
        unitPrice: singleSku.priceMinor,
        availableStock: singleSku.available,
        quantity: 1,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Không thể thêm sản phẩm vào giỏ."
      );
    } finally {
      setQuickAdding(false);
    }
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-subtle">
        <Link to={productHref} className="block h-full w-full">
          <img
            src={buildImgSrc(product.thumbnailUrl)}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {isOutOfStock ? (
            <Badge variant="neutral" className="bg-surface/95">
              Hết hàng
            </Badge>
          ) : promoBadgeLabel ? (
            <Badge variant="primary">{promoBadgeLabel}</Badge>
          ) : null}
        </div>

        <div className="absolute right-2.5 top-2.5">
          <WishlistButton
            variant="overlay"
            item={{
              productId: product.productId,
              slug: product.slug,
              name: product.name,
              brandName: product.brandName,
              imageUrl: product.thumbnailUrl,
              minPrice: product.minPriceMinor,
              inStock: !isOutOfStock,
            }}
          />
        </div>

        {!isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              disabled={quickAdding}
              onClick={handleQuickAdd}
              className="pointer-events-auto flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface/95 px-3 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary disabled:opacity-60 cursor-pointer"
            >
              {quickAdding ? (
                <SpinnerGap className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Handbag className="h-3.5 w-3.5" />
              )}
              <span>
                {product.skuCount > 1 ? "Chọn phân loại" : "Thêm nhanh"}
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 space-y-1">
        {product.brandName && (
          <p className="text-xs text-foreground-subtle">{product.brandName}</p>
        )}
        <Link
          to={productHref}
          className="line-clamp-1 text-sm font-medium text-foreground hover:underline"
        >
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="price-text text-sm font-semibold text-foreground">
            {formatVND(product.minPriceMinor)}
          </span>
          {product.maxPriceMinor > product.minPriceMinor && (
            <span className="price-text text-xs text-foreground-subtle">
              – {formatVND(product.maxPriceMinor)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
