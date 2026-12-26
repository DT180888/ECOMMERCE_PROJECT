import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ProductCard,
  type CategoryTreeNode,
  type ProductListItemDto,
} from "@/features/catalog";

export interface NewArrivalsSectionProps {
  products: ProductListItemDto[];
  isLoading: boolean;
  quickFilterCategories: CategoryTreeNode[];
  selectedCategorySlug: string;
  onSelectCategory: (slug: string) => void;
}

export function NewArrivalsSection({
  products,
  isLoading,
  quickFilterCategories,
  selectedCategorySlug,
  onSelectCategory,
}: NewArrivalsSectionProps) {
  const catalogViewAllHref = selectedCategorySlug
    ? `/catalog?categorySlug=${encodeURIComponent(selectedCategorySlug)}&sortBy=created_desc`
    : "/catalog?sortBy=created_desc";

  return (
    <section className="space-y-4">
      <div className="mobile-gutter flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Sản phẩm mới về
          </h2>

          {quickFilterCategories.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc nhanh theo danh mục"
              className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] flex-nowrap items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategorySlug === ""}
                onClick={() => onSelectCategory("")}
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selectedCategorySlug === ""
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                )}
              >
                Tất cả
              </button>
              {quickFilterCategories.map((cat) => {
                const active = selectedCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.categoryId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectCategory(cat.slug)}
                    className={cn(
                      "inline-flex min-h-[36px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <Link
          to={catalogViewAllHref}
          className="inline-flex shrink-0 items-center gap-1 rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>Xem hàng mới</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5 rounded-lg border border-border bg-surface p-3">
              <Skeleton className="aspect-square w-full rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="Chưa có sản phẩm phù hợp"
          description="Thử chọn danh mục khác hoặc khám phá toàn bộ danh mục sản phẩm."
        />
      ) : (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
