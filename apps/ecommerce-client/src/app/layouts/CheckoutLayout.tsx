import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, LockSimple, Moon, Sun } from "@phosphor-icons/react";
import { useThemeStore } from "@/lib/theme";

export function CheckoutLayout() {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useThemeStore();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="store-container flex h-full items-center justify-between gap-4">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-sm text-foreground-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
          </Link>

          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Minimalism
          </Link>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
              <LockSimple className="h-4 w-4 text-success" weight="fill" />
              <span className="hidden sm:inline">Thanh toán bảo mật</span>
            </span>
            <button
              type="button"
              aria-label={
                theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
              }
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-foreground-muted hover:bg-surface-subtle hover:text-foreground cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}
