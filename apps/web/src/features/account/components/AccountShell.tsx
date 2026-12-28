"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChatCircleDots,
  Crown,
  Heart,
  Package,
  SignOut,
  Ticket,
  User,
  UserCircle,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/session";
import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { MobileSubHeader } from "@/components/layout/MobileSubHeader";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { Skeleton } from "@/components/ui/skeleton";

const ACCOUNT_NAV = [
  { href: "/account", label: "Tổng quan tài khoản", icon: UserCircle },
  { href: "/account/profile", label: "Hồ sơ & Sổ địa chỉ", icon: User },
  { href: "/account/orders", label: "Đơn hàng của tôi", icon: Package },
  { href: "/account/vouchers", label: "Kho Voucher", icon: Ticket },
  { href: "/account/loyalty", label: "Hạng & Điểm thưởng", icon: Crown },
  { href: "/account/tickets", label: "Hỗ trợ & Đổi trả (RMA)", icon: ChatCircleDots },
  { href: "/account/wishlist", label: "Sản phẩm yêu thích", icon: Heart },
];

function getMobileSubpageTitle(pathname: string): string {
  if (pathname.startsWith("/account/orders/")) return "Chi tiết đơn hàng";
  const matched = ACCOUNT_NAV.find(
    (item) => item.href !== "/account" && pathname.startsWith(item.href),
  );
  return matched?.label ?? "Tài khoản";
}

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, initialized, isLoading, logout } = useSession();
  const loading = !initialized || isLoading;

  const isHub = pathname === "/account";
  const isWishlist = pathname === "/account/wishlist";

  React.useEffect(() => {
    if (!loading && !user && !isWishlist) {
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, isWishlist, pathname, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <DesktopStoreHeader />
      <MobileSubHeader
        title={isHub ? "Tài khoản" : getMobileSubpageTitle(pathname)}
        backHref={isHub ? "/" : "/account"}
      />

      <main className={`flex-1 ${isHub ? "pb-24 md:pb-12" : "pb-10 md:pb-12"}`}>
        <div className="store-container py-5 md:py-7">
          {loading && !isWishlist ? (
            <div className="grid gap-8 md:grid-cols-[256px_1fr]">
              <Skeleton className="hidden h-80 w-full md:block" />
              <Skeleton className="h-96 w-full" />
            </div>
          ) : !user && !isWishlist ? null : (
            <div className="grid gap-8 md:grid-cols-[256px_1fr] md:items-start">
              {/* Desktop 256px Sidebar */}
              <aside className="hidden overflow-hidden rounded-2xl bg-surface md:sticky md:top-24 md:block">
                {user ? (
                  <div className="bg-shell px-4 py-4">
                    <p className="truncate font-display text-base font-bold text-shell-fg">
                      {user.displayName || user.email}
                    </p>
                    <p className="truncate text-xs text-shell-muted">{user.email}</p>
                  </div>
                ) : (
                  <div className="border-b border-border px-2.5 pb-3 pt-1">
                    <p className="text-sm font-bold text-fg">Khách vãng lai</p>
                    <Link
                      href="/auth/login?redirect=/account"
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Đăng nhập / Đăng ký
                    </Link>
                  </div>
                )}

                <nav className="space-y-0.5 p-2" aria-label="Menu tài khoản">
                  {ACCOUNT_NAV.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === "/account"
                        ? pathname === "/account"
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-shell font-semibold text-shell-fg [&>svg]:text-accent"
                            : "text-fg-muted hover:bg-surface-subtle hover:text-fg"
                        }`}
                      >
                        <Icon
                          size={17}
                          weight={active ? "fill" : "regular"}
                          className="shrink-0"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}

                  {user && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 flex w-full items-center gap-2.5 border-t border-border px-3 pt-3 pb-1.5 text-sm font-medium text-danger hover:bg-danger-soft/50"
                    >
                      <SignOut size={17} />
                      <span>Đăng xuất</span>
                    </button>
                  )}
                </nav>
              </aside>

              <div className="min-w-0">{children}</div>
            </div>
          )}
        </div>
      </main>

      <div className="hidden md:block">
        <StoreFooter />
      </div>
      {isHub && <MobileBottomBar />}
    </div>
  );
}
