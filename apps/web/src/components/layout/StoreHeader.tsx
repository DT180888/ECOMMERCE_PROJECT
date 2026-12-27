"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  Lightning,
  MagnifyingGlass,
  ShoppingCart,
  Storefront,
  User,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/session";
import { formatVND, FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/format";

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useSession();
  const [keyword, setKeyword] = React.useState("");
  const [fulfillment, setFulfillment] = React.useState<"express" | "pickup">("express");

  const isSubPage = pathname !== "/";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    router.push(trimmed ? `/catalog?keyword=${encodeURIComponent(trimmed)}` : "/catalog");
  };

  return (
    <>
      {/* Top Fulfillment Bar */}
      <div className="bg-fg text-xs text-slate-300">
        <div className="store-container flex min-h-9 flex-wrap items-center justify-between gap-2 py-1.5">
          <div className="inline-flex rounded-full bg-white/10 p-0.5" role="group" aria-label="Phương thức nhận hàng">
            <button
              type="button"
              onClick={() => setFulfillment("express")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                fulfillment === "express" ? "bg-surface text-fg font-semibold" : "text-slate-300 hover:text-white"
              }`}
            >
              <Lightning size={13} weight="fill" className={fulfillment === "express" ? "text-primary" : ""} />
              Giao hỏa tốc 30–60p
            </button>
            <button
              type="button"
              onClick={() => setFulfillment("pickup")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                fulfillment === "pickup" ? "bg-surface text-fg font-semibold" : "text-slate-300 hover:text-white"
              }`}
            >
              <Storefront size={13} weight="bold" className={fulfillment === "pickup" ? "text-fresh" : ""} />
              Nhận tại quầy (0₫ ship)
            </button>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <span>
              Freeship từ{" "}
              <strong className="tabular-nums text-white">
                {formatVND(FREE_SHIPPING_THRESHOLD_MINOR)}
              </strong>
            </span>
            <Link href="/account/tickets" className="hover:text-white">
              Hỗ trợ &amp; Đổi trả RMA
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="store-container flex h-16 items-center gap-3 md:h-[70px] md:gap-5">
          {isSubPage && (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Quay lại"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-fg hover:bg-surface-subtle md:hidden"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-fg">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-white">
              <Storefront size={18} weight="bold" />
            </span>
            <span className="hidden sm:inline">
              Konbini<span className="text-primary">Transit</span>
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="flex h-10 flex-1 items-center rounded-md border border-transparent bg-surface-subtle pl-3 pr-1.5 transition-colors focus-within:border-primary focus-within:bg-surface"
          >
            <MagnifyingGlass size={16} className="shrink-0 text-fg-subtle" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm cơm nắm, sữa tươi Vinamilk, mì ly Hảo Hảo..."
              className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-fg outline-none placeholder:text-fg-subtle"
            />
            <button
              type="submit"
              className="hidden h-7 rounded-sm bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-hover sm:inline-flex sm:items-center"
            >
              Tìm
            </button>
          </form>

          <nav className="hidden items-center gap-2 md:flex" aria-label="Tiện ích khách hàng">
            <Link
              href="/promotions"
              className="inline-flex h-10 items-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-fg hover:bg-surface-subtle"
            >
              Ưu đãi
            </Link>
            <Link
              href="/account/wishlist"
              aria-label="Sản phẩm yêu thích"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-fg hover:bg-surface-subtle"
            >
              <Heart size={18} />
            </Link>
            <Link
              href={user ? "/account" : "/auth/login"}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm font-medium text-fg hover:bg-surface-subtle"
            >
              <User size={17} />
              <span className="max-w-[120px] truncate">
                {user ? user.displayName : "Đăng nhập"}
              </span>
            </Link>
            <Link
              href="/cart"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#BFDBFE] bg-primary-soft px-3.5 text-sm font-semibold text-primary hover:bg-[#D6E6FD]"
            >
              <ShoppingCart size={18} weight="bold" />
              <span>Giỏ hàng</span>
            </Link>
          </nav>

          <Link
            href="/cart"
            aria-label="Giỏ hàng"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary md:hidden"
          >
            <ShoppingCart size={18} weight="bold" />
          </Link>
        </div>
      </header>
    </>
  );
}
