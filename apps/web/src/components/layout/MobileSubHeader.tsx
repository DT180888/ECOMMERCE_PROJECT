"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Basket } from "@phosphor-icons/react";
import { useCart } from "@/features/cart";

export interface MobileSubHeaderProps {
  title: string;
  backHref?: string;
  showCart?: boolean;
}

export function MobileSubHeader({
  title,
  backHref,
  showCart = true,
}: MobileSubHeaderProps) {
  const router = useRouter();
  const { summary } = useCart();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? summary.totalItems : 0;

  return (
    <header className="sticky top-0 z-40 bg-shell px-3 py-2.5 text-shell-fg md:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Quay lại"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-shell-fg hover:bg-shell-elevated"
            >
              <ArrowLeft size={19} weight="bold" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Quay lại"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-shell-fg hover:bg-shell-elevated"
            >
              <ArrowLeft size={19} weight="bold" />
            </button>
          )}
          <span className="truncate text-sm font-semibold text-shell-fg">
            {title}
          </span>
        </div>

        {showCart && (
          <Link
            href="/cart"
            aria-label="Giỏ hàng"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-shell-elevated text-accent"
          >
            <Basket size={17} weight="bold" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        )}
      </div>
    </header>
  );
}
