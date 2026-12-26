import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  House,
  SquaresFour,
  Tag,
  User,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { CategorySidebarList } from "@/components/layout/CategorySidebar";
import { useAuthStore } from "@/features/auth/store";
import { useWishlistStore } from "@/features/wishlist/store";

function shouldShowMobileBottomBar(pathname: string): boolean {
  if (pathname.startsWith("/checkout")) return false;
  if (pathname.startsWith("/auth")) return false;
  return true;
}

export function MobileBottomBar() {
  const { pathname } = useLocation();
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const wishlistCount = useWishlistStore((s) => s.items.length);

  if (!shouldShowMobileBottomBar(pathname)) {
    return null;
  }

  const isHome = pathname === "/";
  const isCatalog = pathname.startsWith("/catalog") || categorySheetOpen;
  const isPromotions = pathname.startsWith("/promotions");
  const isWishlist = pathname.startsWith("/account/wishlist");
  const isAccount = pathname.startsWith("/account") && !isWishlist;

  return (
    <>
      <nav
        aria-label="Điều hướng chính trên di động"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          <Link
            to="/"
            aria-current={isHome ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isHome
                ? "font-semibold text-primary"
                : "font-medium text-foreground-muted hover:text-foreground"
            )}
          >
            <House
              className="h-[22px] w-[22px]"
              weight={isHome ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span>Trang chủ</span>
          </Link>

          <button
            type="button"
            aria-expanded={categorySheetOpen}
            onClick={() => setCategorySheetOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isCatalog
                ? "font-semibold text-primary"
                : "font-medium text-foreground-muted hover:text-foreground"
            )}
          >
            <SquaresFour
              className="h-[22px] w-[22px]"
              weight={isCatalog ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span>Danh mục</span>
          </button>

          <Link
            to="/promotions"
            aria-current={isPromotions ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isPromotions
                ? "font-semibold text-primary"
                : "font-medium text-foreground-muted hover:text-foreground"
            )}
          >
            <Tag
              className="h-[22px] w-[22px]"
              weight={isPromotions ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span>Ưu đãi</span>
          </Link>

          <Link
            to="/account/wishlist"
            aria-current={isWishlist ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isWishlist
                ? "font-semibold text-primary"
                : "font-medium text-foreground-muted hover:text-foreground"
            )}
          >
            <span className="relative inline-flex">
              <Heart
                className="h-[22px] w-[22px]"
                weight={isWishlist ? "fill" : "regular"}
                aria-hidden="true"
              />
              {wishlistCount > 0 && (
                <span className="price-text absolute -right-2 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </span>
            <span>Yêu thích</span>
          </Link>

          <Link
            to={user ? "/account" : "/auth/login"}
            aria-current={isAccount ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isAccount
                ? "font-semibold text-primary"
                : "font-medium text-foreground-muted hover:text-foreground"
            )}
          >
            <User
              className="h-[22px] w-[22px]"
              weight={isAccount ? "fill" : "regular"}
              aria-hidden="true"
            />
            <span>{user ? "Tài khoản" : "Đăng nhập"}</span>
          </Link>
        </div>
      </nav>

      <Sheet open={categorySheetOpen} onOpenChange={setCategorySheetOpen}>
        <SheetContent
          side="left"
          title="Danh mục sản phẩm"
          className="max-w-xs bg-surface p-0"
        >
          <div className="flex h-full flex-col overflow-y-auto">
            <div className="border-b border-border bg-primary-soft px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-primary">
              Tất cả ngành hàng
            </div>
            <div className="flex-1 overflow-y-auto">
              <CategorySidebarList
                onNavigate={() => setCategorySheetOpen(false)}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
