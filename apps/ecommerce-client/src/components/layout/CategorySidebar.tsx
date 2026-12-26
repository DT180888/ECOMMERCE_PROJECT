import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CaretDown,
  CaretRight,
  Crown,
  Sparkle,
  Tag,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useCategoryTree, type CategoryTreeNode } from "@/features/catalog";
import { Skeleton } from "@/components/ui/skeleton";

export interface CategorySidebarListProps {
  onNavigate?: () => void;
  className?: string;
}

export function CategorySidebarList({
  onNavigate,
  className,
}: CategorySidebarListProps) {
  const location = useLocation();
  const { data: tree = [], isLoading } = useCategoryTree();

  const activeCategorySlug = useMemo(() => {
    const sp = new URLSearchParams(location.search);
    return sp.get("categorySlug") || sp.get("category") || "";
  }, [location.search]);

  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  // Auto-expand parent category when one of its children is active
  useEffect(() => {
    if (!activeCategorySlug || tree.length === 0) return;
    const matchParent = tree.find(
      (parent) =>
        parent.slug === activeCategorySlug ||
        parent.children?.some((c) => c.slug === activeCategorySlug)
    );
    if (matchParent) {
      setExpandedIds((prev) => ({ ...prev, [matchParent.categoryId]: true }));
    }
  }, [activeCategorySlug, tree]);

  const toggleExpand = (categoryId: number) => {
    setExpandedIds((prev) => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-2 p-3", className)}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <Skeleton key={idx} className="h-8 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      <nav aria-label="Danh mục sản phẩm" className="divide-y divide-border-subtle">
        {tree.map((cat: CategoryTreeNode) => {
          const hasChildren = (cat.children?.length ?? 0) > 0;
          const isParentActive = activeCategorySlug === cat.slug;
          const isChildActive =
            hasChildren &&
            cat.children.some((c) => c.slug === activeCategorySlug);
          const isExpanded = Boolean(expandedIds[cat.categoryId]);

          return (
            <div key={cat.categoryId} className="py-1">
              <div className="flex items-center justify-between gap-1 px-2">
                <Link
                  to={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
                  onClick={onNavigate}
                  className={cn(
                    "flex-1 rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                    isParentActive || isChildActive
                      ? "bg-primary-soft font-semibold text-primary"
                      : "font-medium text-foreground hover:bg-surface-subtle"
                  )}
                >
                  {cat.name}
                </Link>
                {hasChildren && (
                  <button
                    type="button"
                    aria-label={
                      isExpanded
                        ? `Thu gọn ${cat.name}`
                        : `Mở rộng ${cat.name}`
                    }
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(cat.categoryId)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-foreground-subtle transition-colors hover:bg-surface-subtle hover:text-foreground cursor-pointer"
                  >
                    {isExpanded ? (
                      <CaretDown className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CaretRight className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {hasChildren && isExpanded && (
                <ul className="mt-1 space-y-0.5 pl-5 pr-2 pb-1">
                  {cat.children.map((child) => {
                    const childActive = activeCategorySlug === child.slug;
                    return (
                      <li key={child.categoryId}>
                        <Link
                          to={`/catalog?categorySlug=${encodeURIComponent(
                            child.slug
                          )}`}
                          onClick={onNavigate}
                          className={cn(
                            "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                            childActive
                              ? "bg-primary-soft font-semibold text-primary"
                              : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 shrink-0 rounded-full",
                              childActive ? "bg-primary" : "bg-border-strong"
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate">{child.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-border p-2.5">
        <Link
          to="/promotions"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
            location.pathname.startsWith("/promotions")
              ? "bg-promo-bg text-promo"
              : "text-promo hover:bg-promo-bg"
          )}
        >
          <Tag className="h-4 w-4 shrink-0" weight="duotone" aria-hidden="true" />
          <span>KHUYẾN MÃI &amp; ƯU ĐÃI</span>
        </Link>
        <Link
          to="/catalog?sortBy=created_desc"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
        >
          <Sparkle className="h-4 w-4 shrink-0 text-primary" weight="duotone" aria-hidden="true" />
          <span>HÀNG MỚI VỀ</span>
        </Link>
        <Link
          to="/account/loyalty"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
        >
          <Crown className="h-4 w-4 shrink-0 text-warning" weight="duotone" aria-hidden="true" />
          <span>Chương trình Thành viên</span>
        </Link>
      </div>
    </div>
  );
}

export function CategorySidebar() {
  return (
    <aside className="hidden w-[240px] shrink-0 lg:block">
      <div className="sticky top-20 overflow-hidden rounded-lg border border-border bg-surface shadow-card">
        <div className="bg-primary px-4 py-3 text-xs font-bold uppercase tracking-wider text-primary-foreground">
          Danh mục sản phẩm
        </div>
        <div className="max-h-[calc(100vh-9rem)] overflow-y-auto">
          <CategorySidebarList />
        </div>
      </div>
    </aside>
  );
}
