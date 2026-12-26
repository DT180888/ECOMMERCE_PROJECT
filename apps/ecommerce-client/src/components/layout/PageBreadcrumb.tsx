import { Link } from "react-router-dom";
import { CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function PageBreadcrumb({ items, className }: PageBreadcrumbProps) {
  return (
    <nav
      aria-label="Đường dẫn"
      className={cn(
        "hidden flex-wrap items-center gap-1.5 text-xs text-foreground-muted md:flex",
        className
      )}
    >
      <Link
        to="/"
        className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Trang chủ
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span
            key={`${item.label}-${idx}`}
            className="inline-flex min-w-0 items-center gap-1.5"
          >
            <CaretRight
              className="h-3 w-3 shrink-0 text-foreground-subtle"
              aria-hidden="true"
            />
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="truncate rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </Link>
            ) : (
              <span className="truncate font-semibold text-foreground">
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
