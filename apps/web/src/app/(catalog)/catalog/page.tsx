import Link from "next/link";
import { Package } from "@phosphor-icons/react/dist/ssr";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  buildCatalogHref,
  parseAttrsParam,
  type RawSearchParams,
} from "@/features/catalog/filter-params";
import { loadCatalogStage } from "@/features/catalog/server/catalog-loader";
import { ActiveFilterChips } from "@/features/catalog/components/ActiveFilterChips";
import { CatalogControls } from "@/features/catalog/components/CatalogControls";
import { FilterSidebar } from "@/features/catalog/components/FilterSidebar";
import { ProductCard } from "@/features/catalog/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;
  const {
    params,
    productsPage,
    categoryTree,
    brands,
    filterAttributes,
    categoryDetail,
    collectionDetail,
  } = await loadCatalogStage(resolved);

  const feedTitles: Record<string, string> = {
    fresh_batch: "Lô hàng tươi mới nhập kho (FEFO)",
    fefo_clearance: "Ưu đãi xả kệ cận hạn FEFO",
    best_selling: "Top sản phẩm bán chạy nhất",
  };

  const pageTitle = params.keyword
    ? `Kết quả cho "${params.keyword}"`
    : (params.feed ? feedTitles[params.feed] : undefined) ||
      collectionDetail?.name ||
      categoryDetail?.name ||
      (params.hasPromotion ? "Kệ hàng đang ưu đãi" : "Toàn bộ kệ hàng");

  const attrsMap = parseAttrsParam(params.attrs);
  let activeFilterCount = 0;
  if (params.categorySlug) activeFilterCount += 1;
  if (params.brandSlug) activeFilterCount += 1;
  if (params.collectionSlug) activeFilterCount += 1;
  if (params.minPrice !== undefined || params.maxPrice !== undefined)
    activeFilterCount += 1;
  if (params.hasPromotion) activeFilterCount += 1;
  if (params.promotionId !== undefined) activeFilterCount += 1;
  if (params.feed) activeFilterCount += 1;
  for (const vals of Object.values(attrsMap)) {
    activeFilterCount += vals.length;
  }

  const currentPage = productsPage.page || 1;
  const totalPages = Math.max(
    1,
    Math.ceil((productsPage.total || 0) / (productsPage.size || 24)),
  );

  return (
    <div className="store-container flex flex-col gap-6 py-5 pb-16 md:py-7">
      <PageBreadcrumb items={[{ label: pageTitle }]} />

      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-fg sm:text-3xl">
          {pageTitle}
        </h1>
        <p className="text-xs text-fg-subtle md:hidden">
          <strong className="tabular-nums text-fg">{productsPage.total}</strong>{" "}
          mặt hàng sẵn kho
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
        {/* Desktop Open Architectural Filter Rail */}
        <aside className="hidden lg:block lg:border-r lg:border-border lg:pr-7">
          <div className="sticky top-[24px]">
            <FilterSidebar
              params={params}
              categoryTree={categoryTree}
              brands={brands}
              attributes={filterAttributes}
            />
          </div>
        </aside>

        {/* Main Product Grid */}
        <div className="flex min-w-0 flex-col gap-5">
          <CatalogControls
            params={params}
            total={productsPage.total}
            categoryTree={categoryTree}
            brands={brands}
            attributes={filterAttributes}
            activeFilterCount={activeFilterCount}
          />

          <ActiveFilterChips params={params} />

          {productsPage.items.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="Chưa có sản phẩm khớp bộ lọc"
              description="Thử nới rộng khoảng giá, bỏ bớt tiêu chí lọc hoặc tìm bằng từ khóa khác."
              action={
                <Button asChild variant="outline">
                  <Link href="/catalog">Xem toàn bộ kệ hàng</Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-9">
                {productsPage.items.map((product) => (
                  <ProductCard key={product.productId} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3 border-t border-border pt-6">
                  {currentPage > 1 && (
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={buildCatalogHref(params, {
                          page: currentPage - 1,
                        })}
                      >
                        Trang trước
                      </Link>
                    </Button>
                  )}
                  <span className="tabular-nums px-3 text-xs font-semibold text-fg-muted">
                    Trang {currentPage} / {totalPages}
                  </span>
                  {currentPage < totalPages && (
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={buildCatalogHref(params, {
                          page: currentPage + 1,
                        })}
                      >
                        Trang tiếp
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
