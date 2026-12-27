"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, House, SquaresFour, Tag, User } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/catalog", label: "Danh mục", icon: SquaresFour },
  { href: "/promotions", label: "Ưu đãi", icon: Tag },
  { href: "/account/wishlist", label: "Yêu thích", icon: Heart },
  { href: "/account", label: "Tài khoản", icon: User },
] as const;

export function MobileBottomBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout") || pathname.startsWith("/auth")) {
    return null;
  }

  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                active ? "text-primary font-semibold" : "text-fg-subtle hover:text-fg",
              )}
            >
              <Icon size={20} weight={active ? "fill" : "regular"} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
