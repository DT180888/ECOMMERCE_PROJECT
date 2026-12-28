import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Đường dẫn trang"
      className="hidden items-center gap-1.5 text-xs text-fg-subtle sm:flex"
    >
      <Link href="/" className="transition-colors hover:text-primary">
        SạpMới
      </Link>
      {items.map((item, idx) => (
        <span
          key={`${item.label}-${idx}`}
          className="inline-flex items-center gap-1.5"
        >
          <CaretRight size={11} className="text-border-strong" />
          {item.href ? (
            <Link
              href={item.href}
              className="transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-fg">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
