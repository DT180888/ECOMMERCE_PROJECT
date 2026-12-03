import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import {
  ProductCard,
  useCategoryTree,
  useCollections,
  useFeaturedCategories,
  useHeroSlides,
  useProductsList,
} from "@/features/catalog";

function normalizeActionUrl(raw?: string | null): string {
  if (!raw || !raw.trim()) return "/catalog";
  const trimmed = raw.trim();
  if (trimmed.startsWith("/")) return trimmed;
  return "/catalog";
}

const SERVICE_PILLARS = [
  {
    title: "Miễn phí vận chuyển",
    detail: "Áp dụng cho mọi đơn hàng từ 500.000₫ trên toàn quốc.",
  },
  {
    title: "Đổi trả trực tuyến",
    detail: "Gửi yêu cầu RMA và theo dõi tiến độ ngay trong tài khoản.",
  },
  {
    title: "Thanh toán VietQR",
    detail: "Quét mã chuyển khoản ngân hàng và đối soát tự động.",
  },
] as const;

export default function HomePage() {
  const heroQuery = useHeroSlides();
  const featuredCatsQuery = useFeaturedCategories();
  const categoryTreeQuery = useCategoryTree();
  const collectionsQuery = useCollections();

  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("");
  const productsQuery = useProductsList({
    sortBy: "created_desc",
    size: 8,
    categorySlug: selectedCategorySlug || undefined,
  });

  const slides = heroQuery.data?.items ?? [];
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || heroPaused) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length, heroPaused]);

  const activeSlide =
    slides.length > 0 ? slides[slideIndex % slides.length] : null;

  const products = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items]
  );
  const collections = collectionsQuery.data?.items ?? [];

  const quickFilterCategories = useMemo(() => {
    const treeCats = categoryTreeQuery.data ?? [];
    return treeCats
      .filter((c) => c.productCount > 0 || (c.children?.length ?? 0) > 0)
      .slice(0, 5);
  }, [categoryTreeQuery.data]);

  const categoryCards = useMemo(() => {
    const featuredCats = featuredCatsQuery.data ?? [];
    const treeCats = categoryTreeQuery.data ?? [];
    if (featuredCats.length > 0) {
      return featuredCats.slice(0, 6).map((c) => ({
        id: c.categoryId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.img || null,
        countLabel: c.productCountText,
      }));
    }
    return treeCats
      .filter((c) => c.productCount > 0 || (c.children?.length ?? 0) > 0)
      .slice(0, 6)
      .map((c) => ({
        id: c.categoryId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.imageUrl,
        countLabel: `${c.productCount} thiết kế`,
      }));
  }, [featuredCatsQuery.data, categoryTreeQuery.data]);

  const heroDesktopUrl =
    activeSlide?.assets.fullscreenDesktop?.url ||
    activeSlide?.assets.bannerDesktop?.url ||
    activeSlide?.assets.fullscreenMobile?.url ||
    activeSlide?.assets.bannerMobile?.url;

  const heroMobileUrl =
    activeSlide?.assets.fullscreenMobile?.url ||
    activeSlide?.assets.bannerMobile?.url ||
    heroDesktopUrl;

  const editorialImages = useMemo(() => {
    const imgs = products
      .map((p) => p.thumbnailUrl)
      .filter((u): u is string => Boolean(u));
    return {
      left: imgs[0] || heroDesktopUrl || null,
      right: imgs[1] || imgs[0] || heroDesktopUrl || null,
    };
  }, [products, heroDesktopUrl]);

  const catalogViewAllHref = selectedCategorySlug
    ? `/catalog?categorySlug=${encodeURIComponent(selectedCategorySlug)}&sortBy=created_desc`
    : "/catalog?sortBy=created_desc";

  return (
    <div className="space-y-20 pb-24 lg:space-y-24">
      {/* 1. Full-bleed Responsive Fashion Lookbook Hero */}
      <section
        aria-label="Chiến dịch nổi bật"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative w-full overflow-hidden bg-zinc-950 text-white"
      >
        {heroQuery.isLoading ? (
          <Skeleton className="aspect-[4/5] w-full rounded-none bg-zinc-900 md:aspect-[16/9] md:max-h-[88vh]" />
        ) : activeSlide ? (
          <div className="relative aspect-[4/5] w-full md:aspect-[16/9] md:max-h-[88vh]">
            <picture className="absolute inset-0 block h-full w-full">
              {heroMobileUrl && (
                <source
                  media="(max-width: 767px)"
                  srcSet={buildImgSrc(heroMobileUrl)}
                />
              )}
              <img
                src={buildImgSrc(heroDesktopUrl)}
                alt={activeSlide.titleText}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="h-full w-full object-cover object-center transition-opacity duration-700"
              />
            </picture>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10"
            />

            <div className="store-container relative z-10 flex h-full flex-col justify-end pb-12 sm:pb-16 lg:pb-20">
              <div className="max-w-2xl space-y-3.5">
                {(activeSlide.brandText || activeSlide.tagText) && (
                  <p className="text-xs font-medium text-white/80 sm:text-sm">
                    {[activeSlide.brandText, activeSlide.tagText]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}

                <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
                  {activeSlide.titleText}
                </h1>

                {activeSlide.priceText && (
                  <p className="price-text text-sm font-medium text-white/85 sm:text-base">
                    {activeSlide.priceText}
                  </p>
                )}

                <div className="pt-3">
                  <Link
                    to={normalizeActionUrl(activeSlide.actionUrl)}
                    className="inline-flex h-11 items-center gap-2.5 rounded-lg bg-white px-6 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    <span>Khám phá bộ sưu tập</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {slides.length > 1 && (
              <div className="store-container pointer-events-none absolute inset-x-0 bottom-6 z-20 flex items-center justify-end gap-3 sm:bottom-10">
                <div className="pointer-events-auto flex items-center gap-2 rounded-pill border border-white/20 bg-black/45 px-3 py-1.5 text-white backdrop-blur-md">
                  <button
                    type="button"
                    aria-label="Slide trước"
                    onClick={() =>
                      setSlideIndex(
                        (prev) => (prev - 1 + slides.length) % slides.length
                      )
                    }
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:text-white cursor-pointer"
                  >
                    <CaretLeft className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5 px-1">
                    {slides.map((s, idx) => {
                      const active = idx === slideIndex % slides.length;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Xem slide ${idx + 1}`}
                          onClick={() => setSlideIndex(idx)}
                          className={cn(
                            "h-1 rounded-pill transition-all cursor-pointer",
                            active ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                          )}
                        />
                      );
                    })}
                  </div>

                  <span className="price-text text-xs font-medium text-white/90">
                    {String((slideIndex % slides.length) + 1).padStart(2, "0")}/
                    {String(slides.length).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    aria-label="Slide tiếp theo"
                    onClick={() =>
                      setSlideIndex((prev) => (prev + 1) % slides.length)
                    }
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:text-white cursor-pointer"
                  >
                    <CaretRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="store-container flex aspect-[4/5] flex-col justify-end py-16 md:aspect-[16/9] md:max-h-[88vh] lg:py-24">
            <div className="max-w-2xl space-y-4">
              <p className="text-sm font-medium text-zinc-300">
                Minimalism Collection
              </p>
              <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Trang phục tối giản cho nhịp sống hiện đại
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
                Đường cắt chuẩn xác, chất liệu tự nhiên và bảng màu trung tính
                dễ phối hợp mỗi ngày.
              </p>
              <div className="pt-2">
                <Link
                  to="/catalog"
                  className="inline-flex h-11 items-center gap-2.5 rounded-lg bg-white px-6 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <span>Mua sắm ngay</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Newest Arrivals + Interactive Quick Category Filter */}
      <section className="store-container space-y-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Thiết kế mới về
            </h2>

            {quickFilterCategories.length > 0 && (
              <div
                role="tablist"
                aria-label="Lọc nhanh theo danh mục"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategorySlug === ""}
                  onClick={() => setSelectedCategorySlug("")}
                  className={cn(
                    "rounded-pill px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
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
                      onClick={() => setSelectedCategorySlug(cat.slug)}
                      className={cn(
                        "rounded-pill px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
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
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground shrink-0"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <Skeleton className="aspect-[3/4] w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="Chưa có sản phẩm trong nhóm này"
            description="Hãy chọn danh mục khác hoặc xem toàn bộ bộ sưu tập hiện có."
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {products.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Brand Philosophy Statement & Minimalist Service Strip */}
      <section className="border-y border-border bg-surface">
        <div className="store-container py-14 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-display text-2xl leading-snug text-foreground sm:text-3xl lg:text-4xl">
                Ít chi tiết hơn, để lại{" "}
                <em className="italic font-medium">phom dáng chuẩn xác</em> và
                chất liệu đồng hành dài lâu.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-6">
              {SERVICE_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="border-l border-border pl-4 space-y-1"
                >
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-foreground-muted">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Editorial Campaign / Collections Split */}
      <section className="store-container space-y-7">
        {collections.length > 0 ? (
          <>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Bộ sưu tập tuyển chọn
              </h2>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground shrink-0"
              >
                <span>Tất cả sản phẩm</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {collections.slice(0, 3).map((col) => (
                <Link
                  key={col.id}
                  to={`/catalog?collectionSlug=${encodeURIComponent(col.slug)}`}
                  className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-subtle"
                >
                  <img
                    src={buildImgSrc(col.coverImageUrl)}
                    alt={col.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <h3 className="font-display text-2xl font-semibold tracking-tight">
                      {col.name}
                    </h3>
                    {col.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-white/80">
                        {col.description}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-white">
                      Khám phá ngay
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Link
              to="/catalog?sortBy=created_desc"
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900 sm:aspect-[5/4]"
            >
              {editorialImages.left && (
                <img
                  src={buildImgSrc(editorialImages.left)}
                  alt="Tủ đồ thiết yếu"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <p className="text-xs font-medium text-white/80">
                  Everyday Essentials
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Phom dáng tối giản, dễ phối mỗi ngày
                </h2>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white">
                  Khám phá danh mục
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>

            <Link
              to="/promotions"
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900 sm:aspect-[5/4]"
            >
              {editorialImages.right && (
                <img
                  src={buildImgSrc(editorialImages.right)}
                  alt="Ưu đãi thành viên"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <p className="text-xs font-medium text-white/80">
                  Member Privileges
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Ưu đãi &amp; Voucher dành riêng cho bạn
                </h2>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white">
                  Sưu tầm voucher
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* 5. Editorial Category Index */}
      {categoryCards.length > 0 && (
        <section className="store-container space-y-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Mua sắm theo danh mục
            </h2>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground shrink-0"
            >
              <span>Tất cả danh mục</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categoryCards.map((cat, idx) =>
              cat.imageUrl ? (
                <Link
                  key={cat.id}
                  to={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-surface-subtle"
                >
                  <img
                    src={buildImgSrc(cat.imageUrl)}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="font-display text-xl font-semibold">
                      {cat.name}
                    </p>
                    <p className="mt-0.5 text-xs text-white/80">
                      {cat.countLabel}
                    </p>
                  </div>
                </Link>
              ) : (
                <Link
                  key={cat.id}
                  to={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
                  className="group flex min-h-[156px] flex-col justify-between rounded-xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="price-text text-xs font-medium text-foreground-subtle transition-colors group-hover:text-primary-foreground/70">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <ArrowRight className="h-4 w-4 text-foreground-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary-foreground" />
                  </div>

                  <div className="space-y-1">
                    <p className="font-display text-2xl font-semibold tracking-tight">
                      {cat.name}
                    </p>
                    <p className="price-text text-xs text-foreground-muted transition-colors group-hover:text-primary-foreground/80">
                      {cat.countLabel}
                    </p>
                  </div>
                </Link>
              )
            )}
          </div>
        </section>
      )}
    </div>
  );
}
