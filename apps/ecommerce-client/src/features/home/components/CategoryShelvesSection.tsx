import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProductCard,
  useProductsList,
  type CategoryTreeNode,
} from "@/features/catalog";

interface CategoryShelfRowProps {
  category: CategoryTreeNode;
}

function CategoryShelfRow({ category }: CategoryShelfRowProps) {
  const [selectedSubSlug, setSelectedSubSlug] = useState<string>("");
  const activeSlug = selectedSubSlug || category.slug;

  const productsQuery = useProductsList({
    categorySlug: activeSlug,
    size: 5,
    sortBy: "created_desc",
  });

  const items = productsQuery.data?.items ?? [];
  const children = category.children ?? [];

  if (!productsQuery.isLoading && items.length === 0 && !selectedSubSlug) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="mobile-gutter flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {category.name}
          </h2>

          {children.length > 0 && (
            <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] flex-nowrap items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0">
              <button
                type="button"
                onClick={() => setSelectedSubSlug("")}
                className={cn(
                  "inline-flex min-h-[34px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selectedSubSlug === ""
                    ? "bg-primary-soft font-semibold text-primary"
                    : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                )}
              >
                Tất cả
              </button>
              {children.slice(0, 5).map((sub) => {
                const isActive = selectedSubSlug === sub.slug;
                return (
                  <button
                    key={sub.categoryId}
                    type="button"
                    onClick={() => setSelectedSubSlug(sub.slug)}
                    className={cn(
                      "inline-flex min-h-[34px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary-soft font-semibold text-primary"
                        : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <Link
          to={`/catalog?categorySlug=${encodeURIComponent(activeSlug)}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>Xem thêm {category.name}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {productsQuery.isLoading ? (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5 rounded-lg border border-border bg-surface p-3">
              <Skeleton className="aspect-square w-full rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mobile-bleed-surface px-4 py-6 text-center text-xs text-foreground-subtle">
          Chưa có sản phẩm trong nhóm này.
        </div>
      ) : (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {items.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export interface CategoryShelvesSectionProps {
  categories: CategoryTreeNode[];
}

export function CategoryShelvesSection({
  categories,
}: CategoryShelvesSectionProps) {
  if (categories.length === 0) return null;

  return (
    <div className="space-y-8 lg:space-y-10">
      {categories.slice(0, 4).map((cat) => (
        <CategoryShelfRow key={cat.categoryId} category={cat} />
      ))}
    </div>
  );
}
