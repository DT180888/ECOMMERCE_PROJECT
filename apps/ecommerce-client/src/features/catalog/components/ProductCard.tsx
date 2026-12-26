import { useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingCartSimple, SpinnerGap } from "@phosphor-icons/react";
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
  const { items: cartItems, addItem, updateItem, removeItem } = useSmartCart();
  const [quickAdding, setQuickAdding] = useState(false);

  const productHref = `/product/${product.slug}-${product.productId}`;
  const isOutOfStock = product.skuCount <= 0;
  const activePromo = product.promotions?.[0] ?? null;

  const cartItem =
    product.skuCount === 1 && product.defaultSkuId
      ? cartItems.find((c) => c.skuId === product.defaultSkuId)
      : undefined;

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
      if (product.defaultSkuId) {
        const available = product.defaultSkuAvailable ?? 0;
        if (available <= 0) {
          toast.error("Sản phẩm này hiện đã hết hàng.");
          return;
        }
        await addItem({
          skuId: product.defaultSkuId,
          productId: product.productId,
          productSlug: product.slug,
          productName: product.name,
          skuName: product.defaultSkuCode ?? product.name,
          skuCode: product.defaultSkuCode ?? undefined,
          imageUrl: product.thumbnailUrl,
          unitPrice: product.minPriceMinor,
          availableStock: available,
          quantity: 1,
        });
        return;
      }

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
    <article className="group card-lift flex flex-col overflow-hidden rounded-lg border border-border bg-surface p-3 shadow-card transition-colors hover:border-border-strong">
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-surface">
        <Link to={productHref} className="block h-full w-full">
          <img
            src={buildImgSrc(product.thumbnailUrl)}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="photo-zoom h-full w-full object-cover"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
          {isOutOfStock ? (
            <Badge variant="neutral" className="bg-surface/95 text-[11px]">
              Hết hàng
            </Badge>
          ) : promoBadgeLabel ? (
            <span className="inline-flex items-center rounded-sm bg-danger px-2 py-0.5 text-[11px] font-bold text-white">
              {promoBadgeLabel}
            </span>
          ) : null}
        </div>

        <div className="absolute right-2 top-2">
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
      </div>

      <div className="mt-2.5 flex flex-1 flex-col justify-between gap-2">
        <div className="space-y-1">
          {product.brandName && (
            <p className="truncate text-[11px] font-medium text-foreground-subtle">
              {product.brandName}
            </p>
          )}
          <Link
            to={productHref}
            className="line-clamp-2 min-h-[36px] text-[13px] font-medium leading-[1.38] text-foreground transition-colors group-hover:text-primary"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-end justify-between gap-1.5 pt-1">
          <div className="min-w-0">
            <div className="price-text text-[15px] font-bold leading-tight text-primary">
              {formatVND(product.minPriceMinor)}
            </div>
            {product.maxPriceMinor > product.minPriceMinor ? (
              <div className="price-text text-[11px] text-foreground-subtle">
                ~ {formatVND(product.maxPriceMinor)}
              </div>
            ) : (
              <div className="text-[11px] font-medium text-foreground-subtle">
                {isOutOfStock
                  ? "Tạm hết hàng"
                  : product.skuCount > 1
                    ? `${product.skuCount} phân loại`
                    : "Chính hãng 100%"}
              </div>
            )}
          </div>

          {!isOutOfStock && (
            <div className="shrink-0">
              {cartItem ? (
                <div
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-pill border border-primary bg-primary-soft px-1.5 text-xs font-semibold text-primary sm:h-9"
                >
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    disabled={quickAdding}
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (cartItem.quantity <= 1) {
                        await removeItem(cartItem);
                      } else {
                        await updateItem(cartItem, {
                          quantity: cartItem.quantity - 1,
                        });
                      }
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-pill hover:bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Minus className="h-3.5 w-3.5" weight="bold" />
                  </button>
                  <span className="min-w-[18px] text-center tabular-nums">
                    {cartItem.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    disabled={quickAdding}
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      await updateItem(cartItem, {
                        quantity: cartItem.quantity + 1,
                      });
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-pill hover:bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Plus className="h-3.5 w-3.5" weight="bold" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={
                    product.skuCount > 1
                      ? `Chọn phân loại cho ${product.name}`
                      : `Thêm nhanh ${product.name} vào giỏ`
                  }
                  title={
                    product.skuCount > 1 ? "Chọn phân loại" : "Thêm vào giỏ"
                  }
                  disabled={quickAdding}
                  onClick={handleQuickAdd}
                  className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-10"
                >
                  {quickAdding ? (
                    <SpinnerGap className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingCartSimple className="h-4 w-4" weight="bold" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
