"use client";

import * as React from "react";
import Link from "next/link";
import {
  Basket,
  Leaf,
  Lightning,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { formatVND, FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/format";
import { useCart } from "@/features/cart";

export function MobileDiscoveryHeader() {
  const { summary } = useCart();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? summary.totalItems : 0;

  return (
    <div className="md:hidden">
      <div className="border-b border-white/10 bg-shell px-4 py-1.5 text-[11px] text-shell-muted">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 font-medium text-shell-fg">
            <Lightning size={12} weight="fill" className="text-accent" />
            Giao 30–60p · Chuẩn FEFO
          </span>
          <span className="tabular-nums">
            Freeship {formatVND(FREE_SHIPPING_THRESHOLD_MINOR)}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-shell px-4 py-2.5 text-shell-fg">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            aria-label="Trang chủ SạpMới"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg"
          >
            <Leaf size={18} weight="fill" />
          </Link>

          <Link
            href="/catalog"
            className="flex h-9 flex-1 items-center gap-2 rounded-full bg-shell-elevated px-3.5 text-xs text-shell-muted"
          >
            <MagnifyingGlass size={14} weight="bold" className="shrink-0" />
            <span className="truncate">Tìm thực phẩm tươi, đồ uống...</span>
          </Link>

          <Link
            href="/cart"
            aria-label="Giỏ hàng"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-shell-elevated text-accent"
          >
            <Basket size={18} weight="bold" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>
    </div>
  );
}
