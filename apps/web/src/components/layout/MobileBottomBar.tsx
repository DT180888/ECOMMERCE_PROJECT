"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  House,
  SquaresFour,
  Ticket,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/catalog", label: "Kệ hàng", icon: SquaresFour },
  { href: "/promotions", label: "Ưu đãi", icon: Ticket },
  { href: "/account/wishlist", label: "Đã lưu", icon: Heart },
  { href: "/account", label: "Cá nhân", icon: UserCircle },
] as const;

export function MobileBottomBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {TABS.map((tab) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
              : tab.href === "/account"
                ? pathname === "/account"
                : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                active
                  ? "font-semibold text-primary before:absolute before:inset-x-4 before:top-0 before:h-[2.5px] before:rounded-b-full before:bg-primary"
                  : "text-fg-subtle hover:text-fg",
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
