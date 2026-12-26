import { Link } from "react-router-dom";
import { Minus, Plus, Trash } from "@phosphor-icons/react";
import { Checkbox } from "@/components/ui/checkbox";
import { formatVND } from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import { cn } from "@/lib/cn";
import type { SmartCartItem } from "../types";

export interface CartItemRowProps {
  item: SmartCartItem;
  compact?: boolean;
  onUpdate: (patch: { quantity?: number; isSelected?: boolean }) => void;
  onRemove: () => void;
  onNavigate?: () => void;
}

export function CartItemRow({
  item,
  compact = false,
  onUpdate,
  onRemove,
  onNavigate,
}: CartItemRowProps) {
  const productHref = `/product/${item.productSlug}-${item.productId}`;
  const maxQty = Math.min(20, item.availableStock > 0 ? item.availableStock : 20);

  return (
    <div
      className={cn(
        "flex items-start gap-3.5 py-4",
        !item.isSelected && "opacity-75"
      )}
    >
      <div className="pt-1">
        <Checkbox
          checked={item.isSelected}
          onCheckedChange={(checked) => onUpdate({ isSelected: checked })}
          aria-label={`Chọn mua ${item.productName}`}
        />
      </div>

      <Link
        to={productHref}
        onClick={onNavigate}
        className={cn(
          "aspect-square shrink-0 overflow-hidden rounded-md border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "h-16 w-16" : "h-20 w-20 sm:h-24 sm:w-24"
        )}
      >
        <img
          src={buildImgSrc(item.imageUrl)}
          alt={item.productName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={productHref}
              onClick={onNavigate}
              className={cn(
                "line-clamp-2 rounded-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                compact ? "text-sm" : "text-sm sm:text-base"
              )}
            >
              {item.productName}
            </Link>
            {item.skuLabel && (
              <p className="mt-0.5 text-xs text-foreground-muted">
                Phân loại: {item.skuLabel}
              </p>
            )}
            {!compact && (
              <p className="price-text mt-1 text-xs text-foreground-subtle">
                Đơn giá: {formatVND(item.unitPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label={`Xóa ${item.productName} khỏi giỏ hàng`}
            onClick={onRemove}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-foreground-subtle transition-colors hover:bg-surface-subtle hover:text-danger cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex h-9 items-center rounded-md border border-border bg-surface">
            <button
              type="button"
              aria-label="Giảm số lượng"
              disabled={item.quantity <= 1}
              onClick={() => onUpdate({ quantity: item.quantity - 1 })}
              className="inline-flex h-full w-9 items-center justify-center rounded-l-md text-foreground-muted transition-colors hover:text-foreground disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="price-text min-w-[30px] text-center text-xs font-semibold text-foreground">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Tăng số lượng"
              disabled={item.quantity >= maxQty}
              onClick={() => onUpdate({ quantity: item.quantity + 1 })}
              className="inline-flex h-full w-9 items-center justify-center rounded-r-md text-foreground-muted transition-colors hover:text-foreground disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <span
            className={cn(
              "price-text font-bold text-primary",
              compact ? "text-sm" : "text-sm sm:text-base"
            )}
          >
            {formatVND(item.unitPrice * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
