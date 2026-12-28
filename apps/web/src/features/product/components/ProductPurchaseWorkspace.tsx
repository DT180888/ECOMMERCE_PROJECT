"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowsClockwise,
  Basket,
  Check,
  Leaf,
  Lightning,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatVND } from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { useCart } from "@/features/cart";
import { WishlistButton } from "@/features/wishlist";
import type { ProductDetailDto, SkuItem } from "@/features/catalog/types";

export function ProductPurchaseWorkspace({
  product,
}: {
  product: ProductDetailDto;
}) {
  const router = useRouter();
  const { addItem, isMutating } = useCart();

  const activeSkus = React.useMemo(
    () => product.skus.filter((s) => s.isActive),
    [product.skus],
  );

  const [selectedSku, setSelectedSku] = React.useState<SkuItem | null>(
    () => activeSkus.find((s) => s.available > 0) ?? activeSkus[0] ?? null,
  );
  const [quantity, setQuantity] = React.useState(1);

  const sortedImages = React.useMemo(() => {
    return [...product.images].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return a.sortOrder - b.sortOrder;
    });
  }, [product.images]);

  const [activeImageUrl, setActiveImageUrl] = React.useState<string | null>(
    sortedImages[0]?.url ?? null,
  );

  React.useEffect(() => {
    if (!selectedSku) return;
    const matchedImg = sortedImages.find(
      (img) => img.skuCode && img.skuCode === selectedSku.skuCode,
    );
    if (matchedImg) {
      setActiveImageUrl(matchedImg.url);
    }
    setQuantity(1);
  }, [selectedSku, sortedImages]);

  const optionGroups = React.useMemo(() => {
    const groups = new Map<
      string,
      { slug: string; name: string; values: string[] }
    >();
    for (const sku of activeSkus) {
      for (const opt of sku.options) {
        const existing = groups.get(opt.attributeSlug);
        if (!existing) {
          groups.set(opt.attributeSlug, {
            slug: opt.attributeSlug,
            name: opt.attributeName,
            values: [opt.value],
          });
        } else if (!existing.values.includes(opt.value)) {
          existing.values.push(opt.value);
        }
      }
    }
    return Array.from(groups.values());
  }, [activeSkus]);

  const selectOption = (attrSlug: string, value: string) => {
    const currentChoices = new Map<string, string>();
    for (const opt of selectedSku?.options ?? []) {
      currentChoices.set(opt.attributeSlug, opt.value);
    }
    currentChoices.set(attrSlug, value);

    const exact = activeSkus.find((sku) =>
      Array.from(currentChoices.entries()).every(([slug, val]) =>
        sku.options.some((o) => o.attributeSlug === slug && o.value === val),
      ),
    );
    if (exact) {
      setSelectedSku(exact);
      return;
    }

    const fallback = activeSkus.find((sku) =>
      sku.options.some((o) => o.attributeSlug === attrSlug && o.value === value),
    );
    if (fallback) setSelectedSku(fallback);
  };

  const maxStock = selectedSku?.available ?? 0;
  const inStock = maxStock > 0;
  const displayPrice =
    selectedSku?.priceMinor ?? activeSkus[0]?.priceMinor ?? 0;
  const primaryThumb = activeImageUrl ?? sortedImages[0]?.url ?? null;

  const skuLabel =
    selectedSku?.options.map((o) => o.value).join(" / ") ||
    selectedSku?.skuCode ||
    "Tiêu chuẩn";

  const handleAddToCart = async (goToCart = false) => {
    if (!selectedSku || !inStock) return;
    await addItem({
      skuId: selectedSku.skuId,
      productId: product.productId,
      productSlug: product.slug,
      productName: product.name,
      skuLabel,
      imageUrl: primaryThumb,
      unitPrice: selectedSku.priceMinor,
      availableStock: selectedSku.available,
      quantity,
    });
    if (goToCart) {
      router.push("/cart");
      return;
    }
    toast.success(`Đã thêm ${quantity} × ${product.name} vào giỏ`);
  };

  const wishlistPayload = {
    productId: product.productId,
    slug: product.slug,
    name: product.name,
    brandName: product.brandName,
    imageUrl: sortedImages[0]?.url ?? null,
    minPriceMinor: displayPrice,
    inStock,
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left 7 Cols: Tonal Image Stage & Editorial Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <div className="aspect-[4/3.8] overflow-hidden rounded-2xl bg-surface-subtle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={buildImgSrc(primaryThumb)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {sortedImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {sortedImages.map((img) => {
                  const isSelected = img.url === primaryThumb;
                  return (
                    <button
                      key={img.imageId}
                      type="button"
                      onClick={() => setActiveImageUrl(img.url)}
                      className={cn(
                        "h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-subtle transition-all",
                        isSelected
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-bg"
                          : "opacity-70 hover:opacity-100",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={buildImgSrc(img.url)}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {product.description && (
            <div className="border-t border-border pt-6">
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">
                Giới thiệu sản phẩm
              </h2>
              <p className="mt-2.5 max-w-[68ch] whitespace-pre-line text-sm leading-relaxed text-fg-muted">
                {product.description}
              </p>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Sticky Purchase Console */}
        <aside className="rounded-2xl bg-surface p-6 lg:sticky lg:top-24 lg:col-span-5 sm:p-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {product.brandName && (
                  <Badge tone="neutral">{product.brandName}</Badge>
                )}
                <Badge tone={inStock ? "fresh" : "danger"}>
                  {inStock ? `Sẵn kho ${maxStock} (Lô FEFO)` : "Tạm hết hàng"}
                </Badge>
              </div>

              {selectedSku && (
                <span className="font-mono text-xs text-fg-subtle">
                  {selectedSku.skuCode}
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-[-0.025em] text-fg sm:text-[28px]">
              {product.name}
            </h1>

            <div className="border-y border-border py-4">
              <p className="tabular-nums font-display text-3xl font-extrabold tracking-tight text-primary">
                {formatVND(displayPrice)}
              </p>
            </div>

            {/* Variant Matrix */}
            {optionGroups.length > 0 ? (
              <div className="space-y-3.5">
                {optionGroups.map((group) => {
                  const activeValue = selectedSku?.options.find(
                    (o) => o.attributeSlug === group.slug,
                  )?.value;

                  return (
                    <div key={group.slug} className="space-y-2">
                      <p className="text-xs font-semibold text-fg-muted">
                        {group.name}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.values.map((val) => {
                          const isSelected = activeValue === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => selectOption(group.slug, val)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                                isSelected
                                  ? "bg-shell text-shell-fg"
                                  : "bg-surface-subtle text-fg hover:bg-surface-hover",
                              )}
                            >
                              {isSelected && (
                                <Check
                                  size={12}
                                  weight="bold"
                                  className="text-accent"
                                />
                              )}
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : activeSkus.length > 1 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-fg-muted">Phân loại</p>
                <div className="flex flex-wrap gap-2">
                  {activeSkus.map((sku) => {
                    const isSelected = selectedSku?.skuId === sku.skuId;
                    return (
                      <button
                        key={sku.skuId}
                        type="button"
                        onClick={() => setSelectedSku(sku)}
                        className={cn(
                          "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                          isSelected
                            ? "bg-shell text-shell-fg"
                            : "bg-surface-subtle text-fg hover:bg-surface-hover",
                        )}
                      >
                        {sku.skuCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Desktop Quantity & Action Console */}
            <div className="hidden space-y-4 pt-1 md:block">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-fg-muted">
                  Số lượng đặt
                </span>
                <div className="inline-flex h-10 items-center rounded-full bg-surface-subtle px-1">
                  <button
                    type="button"
                    disabled={!inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Giảm số lượng"
                    className="grid h-8 w-8 place-items-center rounded-full text-fg hover:bg-surface disabled:opacity-40"
                  >
                    <Minus size={14} weight="bold" />
                  </button>
                  <span className="tabular-nums min-w-10 text-center text-sm font-bold text-fg">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!inStock || quantity >= Math.min(20, maxStock)}
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.min(20, maxStock), q + 1),
                      )
                    }
                    aria-label="Tăng số lượng"
                    className="grid h-8 w-8 place-items-center rounded-full text-fg hover:bg-surface disabled:opacity-40"
                  >
                    <Plus size={14} weight="bold" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  size="lg"
                  disabled={!inStock || isMutating}
                  onClick={() => void handleAddToCart(false)}
                  className="flex-1"
                >
                  <Basket size={18} weight="bold" />
                  Thêm vào giỏ
                </Button>
                <Button
                  size="lg"
                  variant="shell"
                  disabled={!inStock || isMutating}
                  onClick={() => void handleAddToCart(true)}
                  className="flex-1"
                >
                  Mua ngay
                </Button>
                <WishlistButton item={wishlistPayload} variant="outline" />
              </div>
            </div>

            {/* Concrete Operational Assurances */}
            <ul className="space-y-2.5 border-t border-border pt-4 text-xs text-fg-muted">
              <li className="flex items-center gap-2.5">
                <Lightning size={15} weight="fill" className="shrink-0 text-primary" />
                <span>Giao nội thành 30–60 phút hoặc nhận tại quầy 0₫</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Leaf size={15} weight="fill" className="shrink-0 text-fresh" />
                <span>Tự động xuất lô có hạn sử dụng tươi mới chuẩn FEFO</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ArrowsClockwise
                  size={15}
                  weight="bold"
                  className="shrink-0 text-fg-subtle"
                />
                <span>Hỗ trợ đổi trả RMA 2 chiều ngay trong mục Tài khoản</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-dock md:hidden">
        <div className="flex items-center gap-2">
          <WishlistButton item={wishlistPayload} variant="compact" />

          <div className="inline-flex h-10 shrink-0 items-center rounded-full bg-surface-subtle px-1">
            <button
              type="button"
              disabled={!inStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Giảm số lượng"
              className="grid h-8 w-7 place-items-center text-fg disabled:opacity-40"
            >
              <Minus size={13} weight="bold" />
            </button>
            <span className="tabular-nums min-w-6 text-center text-xs font-bold text-fg">
              {quantity}
            </span>
            <button
              type="button"
              disabled={!inStock || quantity >= Math.min(20, maxStock)}
              onClick={() =>
                setQuantity((q) => Math.min(Math.min(20, maxStock), q + 1))
              }
              aria-label="Tăng số lượng"
              className="grid h-8 w-7 place-items-center text-fg disabled:opacity-40"
            >
              <Plus size={13} weight="bold" />
            </button>
          </div>

          <Button
            size="md"
            variant="soft"
            disabled={!inStock || isMutating}
            onClick={() => void handleAddToCart(false)}
            className="flex-1 px-2 text-xs"
          >
            Thêm giỏ
          </Button>
          <Button
            size="md"
            disabled={!inStock || isMutating}
            onClick={() => void handleAddToCart(true)}
            className="flex-1 px-2 text-xs"
          >
            Mua ngay
          </Button>
        </div>
      </div>
    </>
  );
}
