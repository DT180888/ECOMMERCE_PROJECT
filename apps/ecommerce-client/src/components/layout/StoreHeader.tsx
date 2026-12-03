import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Handbag,
  Heart,
  List,
  MagnifyingGlass,
  Moon,
  Sun,
  User,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useThemeStore } from "@/lib/theme";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { SearchDialog } from "@/components/layout/SearchDialog";
import { useAuthStore } from "@/features/auth/store";
import { useCartDrawerStore } from "@/features/cart/drawerStore";
import { useSmartCart } from "@/features/cart/useSmartCart";
import { useWishlistStore } from "@/features/wishlist/store";

const NAV_ITEMS = [
  { label: "Sản phẩm", to: "/catalog", match: "catalog" },
  { label: "Hàng mới", to: "/catalog?sort=newest", match: "newest" },
  { label: "Ưu đãi", to: "/promotions", match: "promotions" },
] as const;

export function StoreHeader() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { theme, toggleTheme } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const openDrawer = useCartDrawerStore((s) => s.openDrawer);
  const { totalQuantity: cartCount } = useSmartCart();
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const isNavItemActive = (match: (typeof NAV_ITEMS)[number]["match"]) => {
    const isNewest =
      location.pathname === "/catalog" &&
      new URLSearchParams(location.search).get("sort") === "newest";
    if (match === "newest") return isNewest;
    if (match === "catalog") return location.pathname === "/catalog" && !isNewest;
    return location.pathname.startsWith("/promotions");
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="store-container flex h-full items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-10">
            <button
              type="button"
              aria-label="Mở danh mục điều hướng"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground hover:bg-surface-subtle md:hidden cursor-pointer"
            >
              <List className="h-5 w-5" />
            </button>

            <Link
              to="/"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Minimalism
            </Link>

            <nav
              aria-label="Điều hướng chính"
              className="hidden items-center gap-7 md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.match);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "text-sm font-medium transition-colors",
                      active
                        ? "text-foreground"
                        : "text-foreground-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              aria-label="Tìm kiếm sản phẩm (Ctrl+K)"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground cursor-pointer"
            >
              <MagnifyingGlass className="h-[18px] w-[18px]" />
              <span className="hidden text-xs text-foreground-subtle lg:inline">
                Tìm kiếm
              </span>
            </button>

            <button
              type="button"
              aria-label={
                theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
              }
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              )}
            </button>

            <Link
              to="/account/wishlist"
              aria-label="Sản phẩm yêu thích"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span className="price-text absolute right-1 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to={user ? "/account" : "/auth/login"}
              aria-label={user ? `Tài khoản ${user.displayName}` : "Đăng nhập"}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
            >
              <User className="h-[18px] w-[18px]" />
              {user && (
                <span className="hidden max-w-[110px] truncate text-xs font-medium text-foreground lg:inline">
                  {user.displayName}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Mở giỏ hàng"
              onClick={openDrawer}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle cursor-pointer"
            >
              <Handbag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="price-text absolute right-1 top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" title="Minimalism" className="max-w-xs">
          <nav className="flex flex-col justify-between flex-1 p-5">
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-subtle"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/account/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-subtle"
              >
                Sản phẩm yêu thích
              </Link>
            </div>

            <div className="border-t border-border pt-4 space-y-1">
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-subtle"
                  >
                    Tài khoản ({user.displayName})
                  </Link>
                  <Link
                    to="/account/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                  >
                    Đơn hàng của tôi
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface-subtle"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-sm text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                  >
                    Đăng ký tài khoản
                  </Link>
                </>
              )}
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
