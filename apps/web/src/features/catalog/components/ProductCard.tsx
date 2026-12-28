import * as React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { formatVND } from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { WishlistButton } from "@/features/wishlist";
import { buildProductHref } from "../filter-params";
import type { ProductListItemDto } from "../types";
import { QuickStepper } from "./QuickStepper";

function Root({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("group relative flex flex-col gap-2.5", className)}>
      {children}
    </article>
  );
}

function Media({
  href,
  src,
  alt,
  badges,
  wishlistItem,
  action,
}: {
  href: string;
  src?: string | null;
  alt: string;
  badges?: React.ReactNode;
  wishlistItem?: {
    productId: number;
    slug: string;
    name: string;
    brandName?: string | null;
    imageUrl?: string | null;
    minPriceMinor: number;
    inStock?: boolean;
  };
  action?: React.ReactNode;
}) {
  return (
    <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-surface-subtle transition-colors duration-200 group-hover:bg-surface-hover/80">
      <Link href={href} className="block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={buildImgSrc(src)}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      {badges && (
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1">
          {badges}
        </div>
      )}

      {wishlistItem && (
        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton item={wishlistItem} />
        </div>
      )}

      {action && (
        <div className="absolute bottom-2.5 right-2.5 z-10">{action}</div>
      )}
    </div>
  );
}

function Body({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-1 flex-col justify-between gap-1 px-0.5", className)}>
      {children}
    </div>
  );
}

export function ProductCard({
  product,
  compact = false,
}: {
  product: ProductListItemDto;
  compact?: boolean;
}) {
  const href = buildProductHref(product.slug, product.productId);
  const promo = product.promotions?.[0] ?? null;
  const isOutOfStock =
    product.skuCount === 1 &&
    product.defaultSkuAvailable !== undefined &&
    product.defaultSkuAvailable <= 0;

  const promoLabel = promo
    ? promo.type === 0
      ? `-${promo.value}%`
      : promo.type === 2
        ? "BOGO"
        : promo.type === 3
          ? "Combo"
          : "Ưu đãi"
    : null;

  return (
    <Root>
      <Media
        href={href}
        src={product.thumbnailUrl}
        alt={product.name}
        badges={
          <>
            {promoLabel && <Badge tone="promo">{promoLabel}</Badge>}
            {!isOutOfStock && <Badge tone="fresh">Lô mới</Badge>}
          </>
        }
        wishlistItem={{
          productId: product.productId,
          slug: product.slug,
          name: product.name,
          brandName: product.brandName,
          imageUrl: product.thumbnailUrl,
          minPriceMinor: product.minPriceMinor,
          inStock: !isOutOfStock,
        }}
        action={
          <QuickStepper
            productId={product.productId}
            productSlug={product.slug}
            productName={product.name}
            href={href}
            skuCount={product.skuCount}
            defaultSkuId={product.defaultSkuId}
            defaultSkuCode={product.defaultSkuCode}
            defaultSkuAvailable={product.defaultSkuAvailable ?? 0}
            unitPriceMinor={product.minPriceMinor}
            thumbnailUrl={product.thumbnailUrl}
          />
        }
      />

      <Body className={compact ? "gap-0.5" : undefined}>
        <div className="space-y-0.5">
          {product.brandName && (
            <p className="truncate text-[11px] font-medium text-fg-subtle">
              {product.brandName}
            </p>
          )}
          <Link
            href={href}
            className="line-clamp-2 text-sm font-semibold leading-snug text-fg transition-colors group-hover:text-primary"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-baseline gap-1.5 pt-0.5">
          <span className="tabular-nums text-[15px] font-bold tracking-tight text-fg">
            {formatVND(product.minPriceMinor)}
          </span>
          {product.maxPriceMinor > product.minPriceMinor && (
            <span className="tabular-nums truncate text-[11px] text-fg-subtle">
              – {formatVND(product.maxPriceMinor)}
            </span>
          )}
        </div>
      </Body>
    </Root>
  );
}

ProductCard.Root = Root;
ProductCard.Media = Media;
ProductCard.Body = Body;
