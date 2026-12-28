"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Trash } from "@phosphor-icons/react";
import { useWishlistStore } from "@/features/wishlist";
import { formatVND } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function WishlistPage() {
  const { items, remove, clear } = useWishlistStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Heart size={18} weight="fill" className="text-promo" />
          <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">
            Sản phẩm yêu thích{" "}
            <span className="tabular-nums text-sm font-medium text-fg-muted">
              ({items.length})
            </span>
          </h1>
        </div>
        {items.length > 0 && (
          <Button size="sm" variant="ghost" onClick={clear}>
            Xóa tất cả
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          className="mt-4 border-0"
          icon={<Heart size={22} />}
          title="Chưa có sản phẩm yêu thích"
          description="Nhấn biểu tượng trái tim trên sản phẩm để lưu lại xem sau."
          action={
            <Button asChild size="sm">
              <Link href="/catalog">Khám phá sản phẩm</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <Link
                href={`/product/${item.slug}-${item.productId}`}
                className="flex min-w-0 flex-1 items-center gap-3.5"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-subtle">
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-fg hover:text-primary">
                    {item.name}
                  </p>
                  <p className="tabular-nums mt-0.5 text-sm font-bold text-primary">
                    {formatVND(item.minPriceMinor)}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/product/${item.slug}-${item.productId}`}>
                    Xem sản phẩm
                  </Link>
                </Button>
                <button
                  type="button"
                  aria-label={`Bỏ thích ${item.name}`}
                  onClick={() => remove(item.productId)}
                  className="grid h-9 w-9 place-items-center rounded-md text-fg-subtle hover:bg-danger-soft hover:text-danger"
                >
                  <Trash size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
