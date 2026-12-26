import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Faders, Package, SlidersHorizontal, Tag } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBreadcrumb, type BreadcrumbItem } from "@/components/layout/PageBreadcrumb";
import { cn } from "@/lib/cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ActiveFilterChips,
  buildCatalogSearchParams,
  CATALOG_SORT_OPTIONS,
  FilterDrawer,
  FilterSidebar,
  parseAttrsParam,
  parseCatalogSearchParams,
  ProductCard,
  useCategoryBySlug,
  useCategoryTree,
  useCollectionBySlug,
  useInfiniteProducts,
  type CatalogQueryParams,
} from "@/features/catalog";

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const params = useMemo(
    () => parseCatalogSearchParams(searchParams),
    [searchParams]
  );

  const normalizedSort =
    params.sortBy === "newest" ? "created_desc" : params.sortBy || "created_desc";

  const queryParams = useMemo<CatalogQueryParams>(
    () => ({
      ...params,
      sortBy: normalizedSort,
    }),
    [params, normalizedSort]
  );

  const productsQuery = useInfiniteProducts(queryParams, 24);
  const categoryQuery = useCategoryBySlug(params.categorySlug);
  const collectionQuery = useCollectionBySlug(params.collectionSlug);
  const categoryTreeQuery = useCategoryTree();

  const subCategoryStrip = useMemo(() => {
    const tree = categoryTreeQuery.data ?? [];
    if (!params.categorySlug || tree.length === 0) return null;
    for (const parent of tree) {
      if (parent.slug === params.categorySlug && parent.children?.length > 0) {
        return { parent, items: parent.children };
      }
      if (parent.children?.some((c) => c.slug === params.categorySlug)) {
        return { parent, items: parent.children };
      }
    }
    return null;
  }, [categoryTreeQuery.data, params.categorySlug]);

  const updateParams = (patch: Partial<CatalogQueryParams>) => {
    const merged: CatalogQueryParams = { ...params, ...patch };
    setSearchParams(buildCatalogSearchParams(merged), { replace: true });
  };

  const resetAll = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const allProducts = useMemo(
    () => productsQuery.data?.pages.flatMap((p) => p.items) ?? [],
    [productsQuery.data]
  );

  const totalCount = productsQuery.data?.pages[0]?.total ?? 0;

  const pageTitle = params.keyword
    ? `Kết quả cho "${params.keyword}"`
    : collectionQuery.data?.name ||
      categoryQuery.data?.name ||
      (params.hasPromotion ? "Sản phẩm đang ưu đãi" : "Tất cả sản phẩm");

  const quickParentCategories = useMemo(() => {
    if (params.categorySlug) return [];
    const tree = categoryTreeQuery.data ?? [];
    return tree
      .filter(
        (cat) =>
          cat.productCount > 0 ||
          (cat.children?.some((child) => child.productCount > 0) ?? false)
      )
      .slice(0, 4);
  }, [categoryTreeQuery.data, params.categorySlug]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (params.categorySlug) count += 1;
    if (params.brandSlug) count += 1;
    if (params.collectionSlug) count += 1;
    if (params.minPrice !== undefined || params.maxPrice !== undefined) count += 1;
    if (params.hasPromotion) count += 1;
    if (params.promotionId !== undefined) count += 1;
    const attrsMap = parseAttrsParam(params.attrs);
    for (const values of Object.values(attrsMap)) {
      count += values.length;
    }
    return count;
  }, [params]);

  const hasAnyFilter = activeFilterCount > 0;

  const breadcrumbItems = useMemo<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [{ label: "Sản phẩm", to: "/catalog" }];
    if (subCategoryStrip) {
      if (subCategoryStrip.parent.slug === params.categorySlug) {
        items.push({ label: subCategoryStrip.parent.name });
      } else {
        items.push({
          label: subCategoryStrip.parent.name,
          to: `/catalog?categorySlug=${encodeURIComponent(subCategoryStrip.parent.slug)}`,
        });
        const currentSub = subCategoryStrip.items.find(
          (c) => c.slug === params.categorySlug
        );
        if (currentSub) {
          items.push({ label: currentSub.name });
        }
      }
      return items;
    }
    if (
      params.keyword ||
      params.collectionSlug ||
      params.categorySlug ||
      params.hasPromotion
    ) {
      items.push({ label: pageTitle });
      return items;
    }
    return [{ label: "Tất cả sản phẩm" }];
  }, [subCategoryStrip, params, pageTitle]);

  return (
    <div className="store-container flex flex-col gap-5 py-4 pb-12 md:py-5 lg:py-6">
      {/* Row 1: Dedicated PageBreadcrumb across top */}
      <PageBreadcrumb items={breadcrumbItems} />

      {/* Row 2: 2-Column Layout aligned with Homepage (256px sticky sidebar + main column) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[256px_1fr] lg:items-start">
        {/* Left Sticky FilterSidebar matching Homepage Category card width & header */}
        <aside className="hidden lg:sticky lg:top-[88px] lg:block">
          <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
            <div className="flex h-11 items-center justify-between bg-primary px-4 text-primary-foreground">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <SlidersHorizontal className="h-4 w-4" weight="bold" aria-hidden="true" />
                <span>Bộ lọc sản phẩm</span>
              </div>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-sm text-[11px] font-semibold text-primary-foreground/90 underline-offset-2 hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Đặt lại
                </button>
              )}
            </div>
            <div className="max-h-[calc(100vh-9.5rem)] overflow-y-auto p-4">
              <FilterSidebar
                params={params}
                onChange={updateParams}
                onReset={resetAll}
                hideHeader
              />
            </div>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="min-w-0 space-y-4">
          {/* Compact Toolbar directly on page background: Quick Filters + 1:1 Mobile Filter / Desktop Sort on Row 1, Scrollable Active Filter Badges on Row 2 */}
          <div className="space-y-2.5">
            <h1 className="sr-only">{pageTitle}</h1>

            <div className="mobile-gutter flex items-center justify-between gap-2">
              <div className="no-scrollbar -my-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-0.5 py-1">
                <button
                  type="button"
                  aria-pressed={Boolean(params.hasPromotion)}
                  onClick={() =>
                    updateParams({
                      hasPromotion: params.hasPromotion ? undefined : true,
                    })
                  }
                  className={cn(
                    "inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    params.hasPromotion
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                  )}
                >
                  <Tag className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
                  <span>Đang khuyến mãi</span>
                </button>

                {subCategoryStrip ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({ categorySlug: subCategoryStrip.parent.slug })
                      }
                      className={cn(
                        "inline-flex min-h-[36px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        params.categorySlug === subCategoryStrip.parent.slug
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                      )}
                    >
                      Tất cả {subCategoryStrip.parent.name}
                    </button>
                    {subCategoryStrip.items.map((sub) => {
                      const active = params.categorySlug === sub.slug;
                      return (
                        <button
                          key={sub.categoryId}
                          type="button"
                          onClick={() => updateParams({ categorySlug: sub.slug })}
                          className={cn(
                            "inline-flex min-h-[36px] shrink-0 items-center rounded-pill px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                          )}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </>
                ) : (
                  quickParentCategories.map((cat) => (
                    <button
                      key={cat.categoryId}
                      type="button"
                      onClick={() => updateParams({ categorySlug: cat.slug })}
                      className="inline-flex min-h-[36px] shrink-0 items-center rounded-pill border border-border bg-surface px-3.5 text-xs font-medium text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {cat.name}
                    </button>
                  ))
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {productsQuery.isLoading ? (
                  <Skeleton className="hidden h-4 w-20 rounded-sm md:block" />
                ) : (
                  <span className="price-text hidden text-xs text-foreground-muted md:inline">
                    {totalCount} sản phẩm
                  </span>
                )}

                <button
                  type="button"
                  aria-label={
                    activeFilterCount > 0
                      ? `Mở sắp xếp và bộ lọc (${activeFilterCount} đang chọn)`
                      : "Mở sắp xếp và bộ lọc"
                  }
                  onClick={() => setMobileFilterOpen(true)}
                  className="btn-press relative inline-flex h-9 w-9 aspect-square shrink-0 items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:border-border-strong hover:bg-surface-subtle md:aspect-auto md:w-auto md:gap-1.5 md:px-3 lg:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Faders className="h-4 w-4" aria-hidden="true" />
                  {activeFilterCount > 0 && (
                    <span className="price-text absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-pill bg-primary px-1 text-[10px] font-bold text-primary-foreground md:hidden">
                      {activeFilterCount}
                    </span>
                  )}
                  <span className="hidden text-xs font-medium md:inline">
                    Bộ lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                  </span>
                </button>

                <div className="hidden w-44 md:block">
                  <Select
                    value={normalizedSort}
                    onValueChange={(value) => updateParams({ sortBy: value })}
                  >
                    <SelectTrigger aria-label="Sắp xếp sản phẩm" className="h-9 bg-surface text-xs">
                      <SelectValue placeholder="Sắp xếp" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATALOG_SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <ActiveFilterChips
              params={params}
              onChange={updateParams}
              onReset={resetAll}
              hideHasPromotion
            />
          </div>

          {/* Product Grid */}
          {productsQuery.isLoading ? (
            <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-lg border border-border bg-surface p-3"
                >
                  <Skeleton className="aspect-square w-full rounded-md" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : allProducts.length === 0 ? (
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="Không tìm thấy sản phẩm phù hợp"
              description="Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm để xem thêm sản phẩm."
              action={
                <Button variant="outline" onClick={resetAll}>
                  Xóa tất cả bộ lọc
                </Button>
              }
            />
          ) : (
            <>
              <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                {allProducts.map((product) => (
                  <ProductCard key={product.productId} product={product} />
                ))}
              </div>

              {productsQuery.hasNextPage && (
                <div className="mobile-gutter flex justify-center pt-4">
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={productsQuery.isFetchingNextPage}
                    onClick={() => productsQuery.fetchNextPage()}
                  >
                    {productsQuery.isFetchingNextPage
                      ? "Đang tải thêm..."
                      : "Tải thêm sản phẩm"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <FilterDrawer
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
        params={params}
        onChange={updateParams}
        onReset={resetAll}
        totalCount={totalCount}
      />
    </div>
  );
}
