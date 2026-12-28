"use client";

import * as React from "react";
import { Heart } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { toast } from "@/components/ui/toast";
import { useWishlistStore, type WishlistItem } from "./store";

export interface WishlistButtonProps {
  item: Omit<WishlistItem, "addedAt">;
  variant?: "overlay" | "outline" | "compact";
  label?: string;
  className?: string;
}

export function WishlistButton({
  item,
  variant = "overlay",
  label,
  className,
}: WishlistButtonProps) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isSavedStore = useWishlistStore((s) =>
    s.items.some((x) => x.productId === item.productId),
  );
  const toggle = useWishlistStore((s) => s.toggle);
  const isSaved = mounted ? isSavedStore : false;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(item);
    toast.info(
      added
        ? `Đã lưu "${item.name}" vào danh sách yêu thích`
        : `Đã bỏ "${item.name}" khỏi danh sách yêu thích`,
    );
  };

  if (variant === "outline") {
    return (
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={isSaved ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        onClick={handleClick}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          isSaved
            ? "border-promo/40 bg-promo-soft text-promo"
            : "border-border-strong bg-transparent text-fg hover:bg-surface-subtle",
          className,
        )}
      >
        <Heart size={18} weight={isSaved ? "fill" : "regular"} />
        {label !== undefined && <span>{label}</span>}
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={isSaved ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        onClick={handleClick}
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          isSaved
            ? "border-promo/40 bg-promo-soft text-promo"
            : "border-border-strong bg-surface text-fg hover:bg-surface-subtle",
          className,
        )}
      >
        <Heart size={18} weight={isSaved ? "fill" : "regular"} />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Bỏ ${item.name} khỏi yêu thích`
          : `Lưu ${item.name} vào yêu thích`
      }
      onClick={handleClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-fg-muted shadow-popover transition-colors hover:text-promo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        isSaved && "text-promo",
        className,
      )}
    >
      <Heart size={15} weight={isSaved ? "fill" : "regular"} />
    </button>
  );
}
