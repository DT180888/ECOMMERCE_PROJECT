import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChatCenteredText,
  Heart,
  Medal,
  Package,
  SignOut,
  SquaresFour,
  Ticket,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { PageBreadcrumb, type BreadcrumbItem } from "@/components/layout/PageBreadcrumb";
import { ConfirmActionDialog } from "@/features/account";
import { useAuthStore } from "@/features/auth/store";
import { toast } from "@/lib/toast";

const ACCOUNT_NAV = [
  { label: "Đơn hàng của tôi", to: "/account/orders", end: false, icon: Package },
  { label: "Hạng & Điểm thưởng", to: "/account/loyalty", end: false, icon: Medal },
  { label: "Ví Voucher", to: "/account/vouchers", end: false, icon: Ticket },
  {
    label: "Hỗ trợ & Đổi trả",
    to: "/account/tickets",
    end: false,
    icon: ChatCenteredText,
  },
  { label: "Sản phẩm yêu thích", to: "/account/wishlist", end: false, icon: Heart },
  { label: "Hồ sơ & Địa chỉ", to: "/account/profile", end: false, icon: UserCircle },
] as const;

export function AccountLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const logout = useAuthStore((s) => s.logout);

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isHub = pathname === "/account" || pathname === "/account/";
  const isOrderDetail = pathname.startsWith("/account/orders/");

  const matchedNav = useMemo(
    () => ACCOUNT_NAV.find((item) => pathname.startsWith(item.to)),
    [pathname]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setLogoutConfirmOpen(false);
      toast.info("Đã đăng xuất khỏi tài khoản.");
      navigate("/");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const userInitials = useMemo(() => {
    const name = user?.displayName?.trim();
    if (!name) return "U";
    const parts = name.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [user?.displayName]);

  const breadcrumbItems = useMemo<BreadcrumbItem[]>(() => {
    if (isHub) {
      return [{ label: "Tài khoản của tôi" }];
    }
    const items: BreadcrumbItem[] = [
      { label: "Tài khoản", to: "/account" },
    ];
    if (isOrderDetail) {
      items.push({ label: "Đơn hàng của tôi", to: "/account/orders" });
      items.push({ label: "Chi tiết đơn hàng" });
      return items;
    }
    if (matchedNav) {
      items.push({ label: matchedNav.label });
    }
    return items;
  }, [isHub, isOrderDetail, matchedNav]);

  return (
    <div className="flex min-h-screen flex-col bg-background pb-16 text-foreground md:pb-0">
      <a href="#main-content" className="skip-link">
        Chuyển đến nội dung chính
      </a>
      <div className="hidden md:block">
        <StoreHeader />
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <div className="store-container flex flex-col gap-0 pb-12 pt-0 sm:gap-5 sm:py-5 lg:py-6">
          {!isHub && <PageBreadcrumb items={breadcrumbItems} />}

          {user ? (
            isHub ? (
              /* Full-width Account Hub without Sidebar */
              <section className="min-w-0">
                <Outlet />
              </section>
            ) : (
              /* Sub-pages: Native-app Back Bar on <lg, 256px Sticky Sidebar on >=lg */
              <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[256px_1fr] lg:items-start lg:gap-6">
                <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-background/95 px-4 py-2.5 backdrop-blur-sm sm:-mx-6 sm:px-6 md:top-[72px] lg:hidden">
                  <Link
                    to={isOrderDetail ? "/account/orders" : "/account"}
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isOrderDetail ? "Đơn hàng của tôi" : "Tài khoản của tôi"}
                    </span>
                  </Link>
                  <span className="truncate text-xs font-semibold text-foreground-muted">
                    {isOrderDetail ? "Chi tiết đơn hàng" : matchedNav?.label}
                  </span>
                </div>

                {/* Desktop Sticky Sidebar (256px) */}
                <aside className="hidden lg:sticky lg:top-[88px] lg:block">
                  <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
                    <div className="flex items-center gap-3 border-b border-border px-4 py-4">
                      <Link
                        to="/account"
                        aria-label="Về tổng quan tài khoản"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {userInitials}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to="/account"
                          className="block truncate text-sm font-bold text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {user.displayName}
                        </Link>
                        <p className="truncate text-xs text-foreground-muted">
                          {user.email}
                        </p>
                        <Link
                          to="/account"
                          className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <SquaresFour className="h-3 w-3" aria-hidden="true" />
                          Tổng quan tài khoản
                        </Link>
                      </div>
                    </div>

                    <nav
                      aria-label="Tài khoản khách hàng"
                      className="flex flex-col gap-0.5 p-2"
                    >
                      {ACCOUNT_NAV.map((item) => {
                        const Icon = item.icon;
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                              cn(
                                "inline-flex min-h-[40px] items-center gap-2.5 rounded-md border-l-[3px] px-2.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isActive
                                  ? "border-primary bg-primary-soft/70 font-semibold text-primary"
                                  : "border-transparent font-medium text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                              )
                            }
                          >
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                          </NavLink>
                        );
                      })}

                      <div className="mt-1 border-t border-border-subtle pt-1">
                        <button
                          type="button"
                          disabled={isLoggingOut}
                          onClick={() => setLogoutConfirmOpen(true)}
                          className="inline-flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-md border-l-[3px] border-transparent px-2.5 text-left text-[13px] font-medium text-foreground-muted transition-colors hover:bg-danger-bg hover:text-danger disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <SignOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </nav>
                  </div>
                </aside>

                <section className="min-w-0">
                  <Outlet />
                </section>
              </div>
            )
          ) : (
            <div className="space-y-4 sm:space-y-5 sm:pt-0">
              {initialized && (
                <div className="mobile-bleed-surface flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm">
                  <span className="text-foreground-muted">
                    Đăng nhập để đồng bộ đơn hàng, ví voucher và tích điểm thành viên.
                  </span>
                  <Link
                    to={`/auth/login?redirect=${encodeURIComponent(pathname)}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    Đăng nhập ngay
                  </Link>
                </div>
              )}
              <Outlet />
            </div>
          )}
        </div>
      </main>

      <ConfirmActionDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Đăng xuất khỏi tài khoản?"
        description="Bạn sẽ cần đăng nhập lại để xem đơn hàng, ví voucher và điểm thưởng thành viên."
        confirmLabel="Đăng xuất"
        variant="danger"
        isPending={isLoggingOut}
        onConfirm={() => void handleConfirmLogout()}
      />

      <StoreFooter />
      <MobileBottomBar />
    </div>
  );
}
