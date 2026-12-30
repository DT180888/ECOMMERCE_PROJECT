"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Basket,
  Heart,
  Leaf,
  Lightning,
  MagnifyingGlass,
  Storefront,
  Ticket,
  UserCircle,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/session";
import { formatVND, FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/format";
import { useCart } from "@/features/cart";
import { useWishlistStore } from "@/features/wishlist";

export function DesktopStoreHeader() {
  const router = useRouter();
  const { user } = useSession();
  const { summary, freeship } = useCart();
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const [mounted, setMounted] = React.useState(false);
  const [keyword, setKeyword] = React.useState("");
  const [fulfillment, setFulfillment] = React.useState<"express" | "pickup">(
    "express",
  );

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const trimmedKeyword = keyword.trim();
  const searchHref = trimmedKeyword
    ? `/catalog?keyword=${encodeURIComponent(trimmedKeyword)}`
    : "/catalog";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(searchHref);
  };

  const cartCount = mounted ? summary.totalItems : 0;
  const cartSubtotal = mounted ? summary.subtotalMinor : 0;
  const savedCount = mounted ? wishlistCount : 0;

  return (
    <div className="hidden md:block">
      {/* Top Nori Operational Strip */}
      <div className="border-b border-white/10 bg-shell text-xs text-shell-muted">
        <div className="store-container flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="inline-flex items-center rounded-full bg-shell-elevated p-0.5"
              role="group"
              aria-label="Phương thức nhận hàng"
            >
              <button
                type="button"
                onClick={() => setFulfillment("express")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-medium transition-colors ${
                  fulfillment === "express"
                    ? "bg-accent font-semibold text-accent-fg"
                    : "text-shell-muted hover:text-shell-fg"
                }`}
              >
                <Lightning size={12} weight="fill" />
                Giao 30–60p
              </button>
              <button
                type="button"
                onClick={() => setFulfillment("pickup")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-medium transition-colors ${
                  fulfillment === "pickup"
                    ? "bg-accent font-semibold text-accent-fg"
                    : "text-shell-muted hover:text-shell-fg"
                }`}
              >
                <Storefront size={12} weight="bold" />
                Nhận tại quầy 0₫
              </button>
            </div>

            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <Leaf size={13} weight="fill" className="text-accent" />
              Kiểm soát xuất kho theo lô hạn dùng FEFO
            </span>
          </div>

          <div className="flex items-center gap-5">
            {mounted && cartCount > 0 ? (
              <span className="tabular-nums text-shell-fg">
                {freeship.unlocked ? (
                  <strong className="text-accent">Đã mở khóa Freeship 0₫</strong>
                ) : (
                  <>
                    Thêm{" "}
                    <strong className="text-accent">
                      {formatVND(freeship.remainingMinor)}
                    </strong>{" "}
                    để Freeship
                  </>
                )}
              </span>
            ) : (
              <span>
                Freeship đơn từ{" "}
                <strong className="tabular-nums text-shell-fg">
                  {formatVND(FREE_SHIPPING_THRESHOLD_MINOR)}
                </strong>
              </span>
            )}
            <Link
              href="/catalog"
              className="transition-colors hover:text-shell-fg"
            >
              Kệ hàng hôm nay
            </Link>
            <Link
              href="/account/tickets"
              className="transition-colors hover:text-shell-fg"
            >
              Đổi trả RMA
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Nori Masthead */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-shell text-shell-fg">
        <div className="store-container flex h-[68px] items-center gap-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 focus-visible:outline-none"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-fg transition-transform duration-150 group-hover:scale-[1.03]">
              <Leaf size={19} weight="fill" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-shell-fg">
              Sạp<span className="text-accent">Mới</span>
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="group flex h-10 flex-1 items-center rounded-full bg-shell-elevated pl-4 pr-1.5 text-shell-fg transition-colors focus-within:bg-surface focus-within:text-fg"
          >
            <MagnifyingGlass
              size={16}
              weight="bold"
              className="shrink-0 text-shell-muted group-focus-within:text-fg-subtle"
            />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm sữa tươi, trái cây theo mùa, cơm nắm, đồ uống lạnh..."
              className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-shell-muted group-focus-within:placeholder:text-fg-subtle"
            />
            <button
              type="submit"
              className="inline-flex h-7 items-center rounded-full bg-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Tìm kiếm
            </button>
          </form>

          <nav
            className="flex shrink-0 items-center gap-1.5"
            aria-label="Điều hướng khách hàng"
          >
            <Link
              href="/promotions"
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-fg"
            >
              <Ticket size={18} />
              <span>Ưu đãi</span>
            </Link>

            <Link
              href="/account/wishlist"
              aria-label="Sản phẩm yêu thích"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-fg"
            >
              <Heart size={19} />
              {savedCount > 0 && (
                <span className="tabular-nums absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">
                  {savedCount}
                </span>
              )}
            </Link>

            <Link
              href={user ? "/account" : "/auth/login"}
              className="inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-shell-muted transition-colors hover:bg-shell-elevated hover:text-shell-fg"
            >
              <UserCircle size={20} />
              <span className="max-w-[120px] truncate text-shell-fg">
                {user ? user.displayName : "Tài khoản"}
              </span>
            </Link>

            <Link
              href="/cart"
              className="ml-1 inline-flex h-10 items-center gap-2.5 rounded-full bg-accent px-4 text-sm font-bold text-accent-fg transition-colors hover:bg-[#cdf482]"
            >
              <Basket size={18} weight="bold" />
              {cartCount > 0 ? (
                <span className="tabular-nums">
                  {cartCount} món · {formatVND(cartSubtotal)}
                </span>
              ) : (
                <span>Giỏ hàng</span>
              )}
            </Link>
          </nav>
        </div>
      </header>
    </div>
  );
}
