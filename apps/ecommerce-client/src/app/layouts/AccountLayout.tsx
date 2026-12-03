import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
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
import { CartDrawer } from "@/features/cart/components/CartDrawer";
import { useAuthStore } from "@/features/auth/store";
import { toast } from "@/lib/toast";

const ACCOUNT_NAV = [
  { label: "Tổng quan", to: "/account", end: true, icon: SquaresFour },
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
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info("Đã đăng xuất khỏi tài khoản.");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <StoreHeader />

      <main className="flex-1 py-8 lg:py-12">
        <div className="store-container">
          {user ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <aside className="lg:col-span-3">
                <div className="rounded-xl border border-border bg-surface p-4">
                  <div className="border-b border-border-subtle px-2 pb-4">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.displayName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-foreground-muted">
                      {user.email}
                    </p>
                  </div>

                  <nav
                    aria-label="Tài khoản khách hàng"
                    className="mt-3 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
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
                              "inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                              isActive
                                ? "bg-surface-subtle font-medium text-foreground"
                                : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                            )
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-foreground-muted transition-colors hover:bg-danger-bg hover:text-danger lg:mt-2 cursor-pointer"
                    >
                      <SignOut className="h-4 w-4 shrink-0" />
                      <span>Đăng xuất</span>
                    </button>
                  </nav>
                </div>
              </aside>

              <section className="min-w-0 lg:col-span-9">
                <Outlet />
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-5 py-3.5 text-sm">
                <span className="text-foreground-muted">
                  Đăng nhập để đồng bộ đơn hàng, ví voucher và tích điểm thành viên.
                </span>
                <Link
                  to={`/auth/login?redirect=${encodeURIComponent(pathname)}`}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Đăng nhập ngay
                </Link>
              </div>
              <Outlet />
            </div>
          )}
        </div>
      </main>

      <StoreFooter />
      <CartDrawer />
    </div>
  );
}
