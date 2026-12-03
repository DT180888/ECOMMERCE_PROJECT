import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Faders, Package } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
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
  FilterDrawer,
  FilterSidebar,
  parseCatalogSearchParams,
  ProductCard,
  useCategoryBySlug,
  useCollectionBySlug,
  useInfiniteProducts,
  type CatalogQueryParams,
} from "@/features/catalog";

const SORT_OPTIONS = [
  { value: "created_desc", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp đến cao" },
  { value: "price_desc", label: "Giá: Cao đến thấp" },
  { value: "name_asc", label: "Tên: A đến Z" },
] as const;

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

  const pageDescription = collectionQuery.data?.description ?? null;
  const bannerImageUrl =
    collectionQuery.data?.coverImageUrl || categoryQuery.data?.imageUrl || null;
  const showContextBanner = Boolean(bannerImageUrl && !params.keyword);

  return (
    <div className="store-container py-8 lg:py-12">
      {showContextBanner && (
        <div className="relative mb-8 h-44 overflow-hidden rounded-xl bg-zinc-950 text-white sm:h-56">
          <img
            src={buildImgSrc(bannerImageUrl)}
            alt={pageTitle}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15"
          />
          <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {pageTitle}
            </h1>
            {pageDescription && (
              <p className="mt-1.5 max-w-2xl line-clamp-2 text-xs text-white/85 sm:text-sm">
                {pageDescription}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {(params.categorySlug || params.collectionSlug || params.hasPromotion) && (
            <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-xs text-foreground-subtle">
              <Link to="/" className="hover:text-foreground">
                Trang chủ
              </Link>
              <span>/</span>
              <Link to="/catalog" className="hover:text-foreground">
                Sản phẩm
              </Link>
              <span>/</span>
              <span className="text-foreground">{pageTitle}</span>
            </nav>
          )}

          {!showContextBanner && (
            <>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {pageTitle}
              </h1>
              {pageDescription && (
                <p className="mt-1.5 max-w-2xl text-sm text-foreground-muted">
                  {pageDescription}
                </p>
              )}
            </>
          )}

          <p className="price-text mt-1 text-sm text-foreground-muted">
            {productsQuery.isLoading
              ? "Đang tải danh sách sản phẩm..."
              : `${totalCount} sản phẩm`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden"
          >
            <Faders className="h-4 w-4" aria-hidden="true" />
            Bộ lọc
          </Button>

          <div className="w-48">
            <Select
              value={normalizedSort}
              onValueChange={(value) => updateParams({ sortBy: value })}
            >
              <SelectTrigger aria-label="Sắp xếp sản phẩm" className="h-9 text-xs">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-10 lg:flex-row">
        <aside className="hidden w-64 shrink-0 lg:block">
          <FilterSidebar
            params={params}
            onChange={updateParams}
            onReset={resetAll}
          />
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          <ActiveFilterChips
            params={params}
            onChange={updateParams}
            onReset={resetAll}
          />

          {productsQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="space-y-3">
                  <Skeleton className="aspect-[3/4] w-full rounded-lg" />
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
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {allProducts.map((product) => (
                  <ProductCard key={product.productId} product={product} />
                ))}
              </div>

              {productsQuery.hasNextPage && (
                <div className="flex justify-center pt-6">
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
      />
    </div>
  );
}
