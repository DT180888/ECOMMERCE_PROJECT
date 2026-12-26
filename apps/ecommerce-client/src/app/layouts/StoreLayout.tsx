import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";

function shouldShowMobileBottomBar(pathname: string): boolean {
  if (pathname.startsWith("/checkout")) return false;
  if (pathname.startsWith("/auth")) return false;
  return true;
}

export function StoreLayout() {
  const { pathname } = useLocation();
  const showBottomBar = shouldShowMobileBottomBar(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col bg-background text-foreground",
        showBottomBar && "pb-16 md:pb-0"
      )}
    >
      <a href="#main-content" className="skip-link">
        Chuyển đến nội dung chính
      </a>
      <StoreHeader />
      <main id="main-content" className="flex-1 outline-none">
        <Outlet />
      </main>
      <StoreFooter />
      <MobileBottomBar />
    </div>
  );
}
