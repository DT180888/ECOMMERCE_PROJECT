"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Basket,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { useCart } from "@/features/cart";

export function MobileCatalogHeader() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { summary } = useCart();

  const urlKeyword = searchParams.get("keyword") ?? "";
  const [keyword, setKeyword] = React.useState(urlKeyword);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    setKeyword(urlKeyword);
  }, [urlKeyword]);

  const submitKeyword = (nextVal: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    const trimmed = nextVal.trim();
    if (trimmed) {
      nextParams.set("keyword", trimmed);
    } else {
      nextParams.delete("keyword");
    }
    nextParams.delete("page");
    const qs = nextParams.toString();
    router.replace(qs ? `/catalog?${qs}` : "/catalog");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitKeyword(keyword);
  };

  const cartCount = mounted ? summary.totalItems : 0;

  return (
    <header className="sticky top-0 z-40 bg-shell px-3 py-2.5 text-shell-fg md:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Quay lại"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-shell-fg hover:bg-shell-elevated"
        >
          <ArrowLeft size={19} weight="bold" />
        </button>

        <form
          onSubmit={handleSubmit}
          className="group flex h-9 flex-1 items-center rounded-full bg-shell-elevated px-3 focus-within:bg-surface focus-within:text-fg"
        >
          <MagnifyingGlass
            size={14}
            weight="bold"
            className="shrink-0 text-shell-muted group-focus-within:text-fg-subtle"
          />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm trên kệ SạpMới..."
            className="h-full min-w-0 flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-shell-muted group-focus-within:placeholder:text-fg-subtle"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => {
                setKeyword("");
                submitKeyword("");
              }}
              aria-label="Xóa từ khóa"
              className="rounded-full p-0.5 text-shell-muted hover:text-current"
            >
              <X size={13} weight="bold" />
            </button>
          )}
        </form>

        <Link
          href="/cart"
          aria-label="Giỏ hàng"
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg"
        >
          <Basket size={17} weight="bold" />
          {cartCount > 0 && (
            <span className="tabular-nums absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
