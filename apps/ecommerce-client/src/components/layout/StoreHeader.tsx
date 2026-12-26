import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CaretDown,
  ChatCircleDots,
  EnvelopeSimple,
  Gift,
  Headset,
  Heart,
  List,
  MagnifyingGlass,
  Phone,
  ShoppingBagOpen,
  ShoppingCartSimple,
  Truck,
  User,
} from "@phosphor-icons/react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { SearchDialog } from "@/components/layout/SearchDialog";
import { CategorySidebarList } from "@/components/layout/CategorySidebar";
import { useAuthStore } from "@/features/auth/store";
import { useSmartCart } from "@/features/cart/useSmartCart";
import { useWishlistStore } from "@/features/wishlist/store";
import { useCategoryTree } from "@/features/catalog";
import { formatVND } from "@/lib/format";

const MOBILE_NAV_ITEMS = [
  { label: "Trang chủ", to: "/" },
  { label: "Tất cả sản phẩm", to: "/catalog" },
  { label: "Flash Sale", to: "/catalog?hasPromotion=true" },
  { label: "Ưu đãi & Voucher", to: "/promotions" },
  { label: "Hàng mới về", to: "/catalog?sortBy=created_desc" },
] as const;

export function StoreHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const showMobileBack = location.pathname !== "/";

  const handleMobileBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const user = useAuthStore((s) => s.user);
  const { items: cartItems, totalQuantity: cartCount } = useSmartCart();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { data: categoryTree = [] } = useCategoryTree();

  const cartTotalMinor = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (keyword.trim()) {
      sp.set("keyword", keyword.trim());
    }
    if (selectedCategory) {
      sp.set("categorySlug", selectedCategory);
    }
    const qs = sp.toString();
    navigate(qs ? `/catalog?${qs}` : "/catalog");
  };

  return (
    <>
      {/* Tier 1: Subtle Top Utility Announcement Bar (non-sticky) */}
      <div className="hidden border-b border-border-subtle bg-surface text-xs text-foreground-muted sm:block">
        <div className="store-chrome-container flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <Truck className="h-4 w-4 text-primary" weight="duotone" aria-hidden="true" />
            <span>Miễn phí vận chuyển cho đơn từ 500.000₫</span>
          </div>

          <div className="flex items-center gap-4 lg:gap-5">
            <Link
              to="/account/loyalty"
              className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ưu đãi thành viên</span>
            </Link>
            <Link
              to="/account/tickets"
              className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Headset className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hỗ trợ 24/7</span>
            </Link>
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="price-text">1900 1234</span>
            </span>
            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <EnvelopeSimple className="h-3.5 w-3.5" aria-hidden="true" />
              <span>support@mart24.vn</span>
            </span>
          </div>
        </div>
      </div>

      {/* Tier 2: Sticky Main Header (Solid surface, no frosted glass) */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-surface md:h-[72px]">
        <div className="store-chrome-container flex h-full items-center justify-between gap-2.5 md:gap-3 lg:gap-6">
          {/* Mobile Top Bar (< md): Optional Back + Brand Logo | Search + Cart + Messages */}
          <div className="flex w-full items-center justify-between gap-2 md:hidden">
            <div className="flex min-w-0 items-center gap-1.5">
              {showMobileBack && (
                <button
                  type="button"
                  aria-label="Quay lại"
                  onClick={handleMobileBack}
                  className="btn-press inline-flex h-10 w-10 -ml-1.5 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowLeft className="h-[20px] w-[20px]" aria-hidden="true" />
                </button>
              )}

              <Link
                to="/"
                className="inline-flex items-center gap-2 transition-opacity hover:opacity-90"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <ShoppingBagOpen className="h-4 w-4" weight="bold" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight text-foreground">
                  Mart<span className="text-primary">24</span>
                </span>
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Tìm kiếm sản phẩm"
                onClick={() => setSearchOpen(true)}
                className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MagnifyingGlass className="h-[22px] w-[22px]" aria-hidden="true" />
              </button>

              <Link
                to="/cart"
                aria-label="Xem giỏ hàng"
                className="btn-press relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShoppingCartSimple className="h-[22px] w-[22px]" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="price-text absolute right-0.5 top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              <Link
                to="/account/tickets"
                aria-label="Tin nhắn và hỗ trợ"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChatCircleDots className="h-[22px] w-[22px]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Left (md+): Tablet Menu Trigger + Brand */}
          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <button
              type="button"
              aria-label="Mở danh mục điều hướng"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 -ml-1.5 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle lg:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <List className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShoppingBagOpen className="h-5 w-5" weight="bold" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Mart<span className="text-primary">24</span>
              </span>
            </Link>
          </div>

          {/* Center: Unified Search Bar with Category Selector + Button */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden h-11 flex-1 max-w-2xl items-center rounded-lg border border-border bg-surface-subtle p-1 transition-colors focus-within:border-primary focus-within:bg-surface md:flex"
          >
            <div className="flex flex-1 items-center gap-2 pl-3">
              <MagnifyingGlass
                className="h-4 w-4 shrink-0 text-foreground-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Bạn cần tìm gì hôm nay?"
                aria-label="Từ khóa tìm kiếm"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none"
              />
            </div>

            <div className="relative flex items-center border-l border-border px-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Lọc theo danh mục"
                className="h-8 max-w-[150px] appearance-none bg-transparent pr-5 pl-1 text-xs font-medium text-foreground-muted focus:outline-none cursor-pointer"
              >
                <option value="">Tất cả danh mục</option>
                {categoryTree.map((cat) => (
                  <option key={cat.categoryId} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <CaretDown
                className="pointer-events-none absolute right-2.5 h-3 w-3 text-foreground-subtle"
                aria-hidden="true"
              />
            </div>

            <button
              type="submit"
              className="btn-press inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tìm kiếm
            </button>
          </form>

          {/* Right (md+): Account + Wishlist + Cart with Live Subtotal */}
          <div className="hidden shrink-0 items-center gap-2 md:flex sm:gap-3.5">
            <Link
              to={user ? "/account" : "/auth/login"}
              aria-label={user ? `Tài khoản ${user.displayName}` : "Đăng nhập / Đăng ký"}
              className="inline-flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <User className="h-[22px] w-[22px] shrink-0 text-foreground" aria-hidden="true" />
              <div className="hidden leading-tight xl:block">
                <div className="text-[11px] text-foreground-muted">
                  {user ? "Xin chào," : "Đăng nhập / Đăng ký"}
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
                  <span className="max-w-[110px] truncate">
                    {user ? user.displayName : "Tài khoản của tôi"}
                  </span>
                  <CaretDown className="h-3 w-3 text-foreground-subtle" aria-hidden="true" />
                </div>
              </div>
            </Link>

            <Link
              to="/account/wishlist"
              aria-label="Sản phẩm yêu thích"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Heart className="h-[22px] w-[22px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="price-text absolute right-0.5 top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Xem giỏ hàng"
              className="btn-press inline-flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="relative inline-flex h-7 w-7 items-center justify-center text-foreground">
                <ShoppingCartSimple className="h-[23px] w-[23px]" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="price-text absolute -right-1.5 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </span>
              <div className="hidden leading-tight sm:block">
                <div className="text-[11px] text-foreground-muted">Giỏ hàng</div>
                <div className="price-text text-xs font-bold text-foreground">
                  {formatVND(cartTotalMinor)}
                </div>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" title="Mart24 — Danh mục" className="max-w-xs bg-surface p-0">
          <div className="flex h-full flex-col overflow-y-auto">
            <div className="space-y-1 border-b border-border p-3">
              {MOBILE_NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="bg-primary-soft px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                Danh mục sản phẩm
              </div>
              <CategorySidebarList onNavigate={() => setMobileMenuOpen(false)} />
            </div>

            <div className="space-y-1 border-t border-border p-3">
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface-subtle"
                  >
                    Tài khoản ({user.displayName})
                  </Link>
                  <Link
                    to="/account/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-3 text-sm text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
                  >
                    Đơn hàng của tôi
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[40px] items-center rounded-lg px-3 text-sm text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
                  >
                    Đăng ký tài khoản
                  </Link>
                </>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
