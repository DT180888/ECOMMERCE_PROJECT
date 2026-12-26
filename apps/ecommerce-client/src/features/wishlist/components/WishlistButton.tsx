import type { MouseEvent } from "react";
import { Heart } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast";
import { useWishlistStore, type WishlistItem } from "../store";

export interface WishlistButtonProps {
  item: Omit<WishlistItem, "addedAt">;
  variant?: "overlay" | "outline";
  label?: string;
  className?: string;
}

export function WishlistButton({
  item,
  variant = "overlay",
  label,
  className,
}: WishlistButtonProps) {
  const isSaved = useWishlistStore((s) =>
    s.items.some((x) => x.productId === item.productId)
  );
  const toggle = useWishlistStore((s) => s.toggle);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(item);
    toast.info(
      added
        ? `Đã thêm "${item.name}" vào yêu thích.`
        : `Đã bỏ "${item.name}" khỏi yêu thích.`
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
          "inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isSaved
            ? "border-foreground bg-surface-subtle text-foreground"
            : "border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-hover",
          className
        )}
      >
        <Heart
          className={cn("h-4 w-4", isSaved ? "text-danger" : "text-foreground")}
          weight={isSaved ? "fill" : "regular"}
        />
        {label !== undefined && <span>{label}</span>}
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
        "inline-flex h-8 w-8 items-center justify-center rounded-pill border border-border bg-surface text-foreground shadow-card transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
        className
      )}
    >
      <Heart
        className={cn("h-4 w-4", isSaved ? "text-danger" : "text-foreground")}
        weight={isSaved ? "fill" : "regular"}
      />
    </button>
  );
}
