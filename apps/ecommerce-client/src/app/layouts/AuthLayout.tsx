import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, Moon, Sun } from "@phosphor-icons/react";
import { useThemeStore } from "@/lib/theme";

export function AuthLayout() {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useThemeStore();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="h-16 border-b border-border bg-surface">
        <div className="store-container flex h-full items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-foreground-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Cửa hàng</span>
          </Link>

          <Link
            to="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Minimalism
          </Link>

          <button
            type="button"
            aria-label={
              theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
            }
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground-muted hover:bg-surface-subtle hover:text-foreground cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
