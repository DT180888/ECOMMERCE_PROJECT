"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Basket } from "@phosphor-icons/react";
import { formatVND } from "@/lib/format";
import { useCart } from "@/features/cart";

export function FloatingCartDock() {
  const { summary, freeship } = useCart();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || summary.totalItems === 0) {
    return null;
  }

  return (
    <div className="fixed inset-x-3 bottom-[72px] z-30 md:hidden">
      <Link
        href="/cart"
        className="flex items-center justify-between gap-3 rounded-2xl bg-shell px-3.5 py-2.5 text-shell-fg shadow-float"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-shell-elevated text-accent">
            <Basket size={18} weight="bold" />
          </span>
          <div className="min-w-0">
            <p className="tabular-nums truncate text-xs font-bold text-shell-fg">
              {summary.totalItems} món · {formatVND(summary.subtotalMinor)}
            </p>
            <p className="truncate text-[11px] text-shell-muted">
              {freeship.unlocked
                ? "Đã đạt Freeship 0₫"
                : `Thêm ${formatVND(freeship.remainingMinor)} để Freeship`}
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-fg">
          Chốt đơn
          <ArrowRight size={13} weight="bold" />
        </span>
      </Link>
    </div>
  );
}
