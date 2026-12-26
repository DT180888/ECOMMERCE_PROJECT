import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, LockSimple, ShoppingBagOpen } from "@phosphor-icons/react";

export function CheckoutLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-surface md:h-16">
        <div className="store-chrome-container flex h-full items-center justify-between gap-4">
          <Link
            to="/cart"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2 -ml-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ hàng</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBagOpen className="h-4 w-4" weight="bold" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Mart<span className="text-primary">24</span>
            </span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
            <LockSimple className="h-4 w-4 text-primary" weight="fill" aria-hidden="true" />
            <span className="hidden sm:inline">Thanh toán bảo mật</span>
          </span>
        </div>
      </header>

      <main className="flex-1 py-0 pb-12 sm:py-5 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}
