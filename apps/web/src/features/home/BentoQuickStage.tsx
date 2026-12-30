"use client";

import * as React from "react";
import Link from "next/link";
import {
  HeroStage,
  type HeroStageProductItem,
} from "@my-project/hero-stage";
import "@my-project/hero-stage/styles.css";
import { toast } from "@/components/ui/toast";
import { useCart } from "@/features/cart";
import type { HeroSlideDto, ProductListItemDto } from "@/features/catalog/types";
import { buildImgSrc } from "@/lib/media";

export function BentoQuickStage({
  heroSlides,
  fallbackProducts,
}: {
  heroSlides: HeroSlideDto[];
  fallbackProducts: ProductListItemDto[];
}) {
  const { getSkuQty, addItem, setQty, isMutating } = useCart();
  const [addingCombo, setAddingCombo] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddSku = async (
    item: HeroStageProductItem,
    effectivePrice: number,
  ) => {
    if (!item.defaultSkuId) return;
    await addItem({
      skuId: item.defaultSkuId,
      productId: item.productId,
      productSlug: item.slug,
      productName: item.name,
      skuLabel: item.defaultSkuCode || "Tiêu chuẩn",
      imageUrl: item.thumbnailUrl,
      unitPrice: effectivePrice,
      availableStock: item.defaultSkuAvailable ?? 0,
      quantity: 1,
    });
    toast.success(`Đã thêm "${item.name}" vào giỏ hàng.`);
  };

  const handleAddCombo = async (items: HeroStageProductItem[]) => {
    if (items.length === 0 || addingCombo) return;
    setAddingCombo(true);
    try {
      for (const item of items) {
        if (!item.defaultSkuId) continue;
        const hasDiscount =
          item.effectivePriceMinor != null &&
          item.effectivePriceMinor < item.minPriceMinor;
        const unitPrice = hasDiscount
          ? item.effectivePriceMinor!
          : item.minPriceMinor;
        await addItem({
          skuId: item.defaultSkuId,
          productId: item.productId,
          productSlug: item.slug,
          productName: item.name,
          skuLabel: item.defaultSkuCode || "Tiêu chuẩn",
          imageUrl: item.thumbnailUrl,
          unitPrice,
          availableStock: item.defaultSkuAvailable ?? 0,
          quantity: 1,
        });
      }
      toast.success(`Đã thêm trọn bộ ${items.length} món vào giỏ hàng.`);
    } finally {
      setAddingCombo(false);
    }
  };

  return (
    <HeroStage
      slides={heroSlides}
      fallbackProducts={fallbackProducts}
      autoRotate
      resolveImageSrc={buildImgSrc}
      renderLink={({ href, className, ariaLabel, children }) => (
        <Link href={href} className={className} aria-label={ariaLabel}>
          {children}
        </Link>
      )}
      getSkuQty={(skuId) => (mounted ? getSkuQty(skuId) : 0)}
      onAddSku={handleAddSku}
      onSetSkuQty={setQty}
      onAddCombo={handleAddCombo}
      isMutatingCart={isMutating}
      isAddingCombo={addingCombo}
    />
  );
}
