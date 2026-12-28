"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, SlidersHorizontal } from "@phosphor-icons/react";
import { useCart } from "@/features/cart";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

export interface QuickStepperProps {
  productId: number;
  productSlug: string;
  productName: string;
  href: string;
  skuCount: number;
  defaultSkuId?: number | null;
  defaultSkuCode?: string | null;
  defaultSkuAvailable?: number;
  unitPriceMinor: number;
  thumbnailUrl?: string | null;
  tone?: "light" | "dark";
}

export function QuickStepper({
  productId,
  productSlug,
  productName,
  href,
  skuCount,
  defaultSkuId,
  defaultSkuCode,
  defaultSkuAvailable = 0,
  unitPriceMinor,
  thumbnailUrl,
  tone = "light",
}: QuickStepperProps) {
  const { getSkuQty, addItem, setQty, isMutating } = useCart();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (skuCount > 1 || !defaultSkuId) {
    return (
      <Link
        href={href}
        aria-label={`Chọn phân loại cho ${productName}`}
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
          tone === "dark"
            ? "bg-white/15 text-shell-fg hover:bg-accent hover:text-accent-fg"
            : "bg-surface text-fg shadow-popover hover:bg-primary hover:text-white",
        )}
      >
        <SlidersHorizontal size={15} weight="bold" />
      </Link>
    );
  }

  if (defaultSkuAvailable <= 0) {
    return (
      <span
        className={cn(
          "inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold",
          tone === "dark"
            ? "bg-white/10 text-shell-muted"
            : "bg-surface/95 text-fg-subtle",
        )}
      >
        Tạm hết
      </span>
    );
  }

  const qty = mounted ? getSkuQty(defaultSkuId) : 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem({
      skuId: defaultSkuId,
      productId,
      productSlug,
      productName,
      skuLabel: defaultSkuCode || "Tiêu chuẩn",
      imageUrl: thumbnailUrl,
      unitPrice: unitPriceMinor,
      availableStock: defaultSkuAvailable,
      quantity: 1,
    });
    toast.success(`Đã thêm ${productName} vào giỏ`);
  };

  const handleAdjust = async (e: React.MouseEvent, nextQty: number) => {
    e.preventDefault();
    e.stopPropagation();
    await setQty(defaultSkuId, nextQty);
  };

  if (qty <= 0) {
    return (
      <button
        type="button"
        disabled={isMutating}
        onClick={handleAdd}
        aria-label={`Thêm ${productName} vào giỏ`}
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-150 hover:scale-[1.04] disabled:opacity-50",
          tone === "dark"
            ? "bg-accent text-accent-fg hover:bg-[#cdf482]"
            : "bg-primary text-white shadow-popover hover:bg-primary-hover",
        )}
      >
        <Plus size={16} weight="bold" />
      </button>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex h-9 items-center rounded-full px-1",
        tone === "dark"
          ? "bg-accent text-accent-fg"
          : "bg-shell text-shell-fg shadow-popover",
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        disabled={isMutating}
        onClick={(e) => handleAdjust(e, qty - 1)}
        aria-label="Giảm số lượng"
        className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/10 disabled:opacity-45"
      >
        <Minus size={13} weight="bold" />
      </button>
      <span className="tabular-nums min-w-6 text-center text-xs font-bold">
        {qty}
      </span>
      <button
        type="button"
        disabled={isMutating || qty >= defaultSkuAvailable}
        onClick={(e) => handleAdjust(e, qty + 1)}
        aria-label="Tăng số lượng"
        className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/10 disabled:opacity-35"
      >
        <Plus size={13} weight="bold" />
      </button>
    </div>
  );
}
