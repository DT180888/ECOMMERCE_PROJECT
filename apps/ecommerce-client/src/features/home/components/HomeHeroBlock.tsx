import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  List,
  SquaresFour,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import type { CategoryTreeNode, HeroSlideDto } from "@/features/catalog";

function normalizeActionUrl(raw?: string | null): string {
  if (!raw || !raw.trim()) return "/catalog";
  const trimmed = raw.trim();
  return trimmed.startsWith("/") ? trimmed : "/catalog";
}

export interface HomeHeroBlockProps {
  slides: HeroSlideDto[];
  isSlidesLoading: boolean;
  categories: CategoryTreeNode[];
  isCategoriesLoading: boolean;
}

export function HomeHeroBlock({
  slides,
  isSlidesLoading,
  categories,
  isCategoriesLoading,
}: HomeHeroBlockProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [hoveredCatId, setHoveredCatId] = useState<number | null>(null);

  const activeCategory =
    hoveredCatId !== null
      ? categories.find(
          (c) => c.categoryId === hoveredCatId && (c.children?.length ?? 0) > 0
        ) ?? null
      : null;

  const activeSlide =
    slides.length > 0 ? slides[slideIndex % slides.length] : null;

  const heroImageUrl =
    activeSlide?.assets.bannerDesktop?.url ||
    activeSlide?.assets.fullscreenDesktop?.url ||
    activeSlide?.assets.bannerMobile?.url ||
    activeSlide?.assets.fullscreenMobile?.url;

  const handlePrev = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      aria-label="Danh mục và chiến dịch nổi bật"
      className="grid grid-cols-1 gap-5 lg:h-[420px] lg:grid-cols-[256px_1fr]"
    >
      {/* Left: Equal-Height Category Menu Card with Flyout Sub-Categories (Desktop) */}
      <div
        onMouseLeave={() => setHoveredCatId(null)}
        className="relative hidden h-full rounded-lg border border-border bg-surface shadow-card lg:flex lg:flex-col"
      >
        <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-t-lg bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground">
          <List className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span>Danh mục sản phẩm</span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto py-1">
          {isCategoriesLoading ? (
            <div className="space-y-1.5 p-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <Skeleton key={idx} className="h-8 w-full rounded-md" />
              ))}
            </div>
          ) : (
            <nav aria-label="Danh mục ngành hàng" className="flex-1">
              {categories.map((cat) => {
                const hasChildren = (cat.children?.length ?? 0) > 0;
                const isHovered = hoveredCatId === cat.categoryId;
                return (
                  <Link
                    key={cat.categoryId}
                    to={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
                    onMouseEnter={() =>
                      setHoveredCatId(hasChildren ? cat.categoryId : null)
                    }
                    onFocus={() =>
                      setHoveredCatId(hasChildren ? cat.categoryId : null)
                    }
                    className={cn(
                      "group flex items-center justify-between gap-2 px-4 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      isHovered
                        ? "bg-primary-soft text-primary"
                        : "text-foreground hover:bg-primary-soft hover:text-primary"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {cat.imageUrl ? (
                        <img
                          src={buildImgSrc(cat.imageUrl)}
                          alt=""
                          aria-hidden="true"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="h-4 w-4 shrink-0 rounded-sm object-cover"
                        />
                      ) : (
                        <SquaresFour
                          className="h-4 w-4 shrink-0 text-foreground-subtle transition-colors group-hover:text-primary"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{cat.name}</span>
                    </span>
                    {hasChildren && (
                      <CaretRight
                        className="h-3.5 w-3.5 shrink-0 text-foreground-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Flyout Panel for Sub-categories */}
        {activeCategory && (
          <div
            role="region"
            aria-label={`Danh mục con của ${activeCategory.name}`}
            className="absolute left-[calc(100%+8px)] top-0 bottom-0 z-30 flex w-[300px] flex-col justify-between overflow-y-auto rounded-lg border border-border bg-surface p-4 shadow-popover"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                <h3 className="text-sm font-bold text-foreground">
                  {activeCategory.name}
                </h3>
                <Link
                  to={`/catalog?categorySlug=${encodeURIComponent(activeCategory.slug)}`}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Xem tất cả
                </Link>
              </div>
              <ul className="grid grid-cols-1 gap-1">
                {activeCategory.children.map((sub) => (
                  <li key={sub.categoryId}>
                    <Link
                      to={`/catalog?categorySlug=${encodeURIComponent(sub.slug)}`}
                      className="flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-foreground-muted transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="truncate">{sub.name}</span>
                      {sub.productCount > 0 && (
                        <span className="price-text text-xs text-foreground-subtle">
                          {sub.productCount}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/catalog?categorySlug=${encodeURIComponent(activeCategory.slug)}`}
              className="mt-4 flex items-center justify-between rounded-md bg-surface-subtle px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              <span>Khám phá {activeCategory.name}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Right: Full-Height Hero Banner Carousel */}
      <div className="flex min-w-0 flex-col lg:h-full">
        {isSlidesLoading ? (
          <Skeleton className="min-h-[240px] w-full flex-1 rounded-none bg-surface-subtle sm:min-h-[340px] sm:rounded-lg lg:min-h-0" />
        ) : !activeSlide ? (
          <div className="relative flex min-h-[240px] flex-1 flex-col justify-center overflow-hidden rounded-none border-x-0 border-b border-t-0 border-border bg-surface p-6 sm:min-h-[340px] sm:rounded-lg sm:border sm:p-10 lg:min-h-0">
            <div className="max-w-lg space-y-3.5">
              <span className="inline-flex items-center rounded-sm bg-primary-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                Siêu thị đa ngành hàng
              </span>
              <h1 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                Mua sắm thông minh, ưu đãi tốt mỗi ngày
              </h1>
              <p className="text-sm leading-relaxed text-foreground-muted">
                Hàng ngàn sản phẩm chính hãng, miễn phí giao hàng từ 500.000₫,
                thanh toán VietQR tự động và tích điểm đổi quà trực tiếp.
              </p>
              <div className="pt-2">
                <Link
                  to="/catalog"
                  className="btn-press inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>Khám phá sản phẩm</span>
                  <ArrowRight className="h-4 w-4" weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="group relative flex min-h-[240px] flex-1 overflow-hidden rounded-none border-x-0 border-b border-t-0 border-border bg-surface-subtle sm:min-h-[340px] sm:rounded-lg sm:border lg:min-h-0">
            {!activeSlide.titleText && (
              <h1 className="sr-only">Mart24 — Siêu thị đa ngành hàng trực tuyến</h1>
            )}
            <Link
              to={normalizeActionUrl(activeSlide.actionUrl)}
              className="relative block h-full w-full flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <img
                src={buildImgSrc(heroImageUrl)}
                alt={activeSlide.titleText || "Chiến dịch nổi bật"}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="photo-zoom absolute inset-0 h-full w-full object-cover"
              />

              {(activeSlide.titleText ||
                activeSlide.brandText ||
                activeSlide.priceText) && (
                <div className="relative z-10 flex h-full max-w-lg flex-col justify-center bg-gradient-to-r from-black/70 via-black/35 to-transparent p-6 text-white sm:p-10">
                  {activeSlide.brandText && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/90 sm:text-sm">
                      {activeSlide.brandText}
                    </p>
                  )}
                  {activeSlide.titleText && (
                    <h1 className="mt-1.5 line-clamp-2 text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
                      {activeSlide.titleText}
                    </h1>
                  )}
                  {activeSlide.tagText && (
                    <p className="mt-2 text-xs text-white/85 sm:text-sm">
                      {activeSlide.tagText}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <span className="btn-press inline-flex h-10 items-center rounded-md bg-primary px-5 text-xs font-semibold text-primary-foreground">
                      Khám phá sản phẩm
                    </span>
                    {activeSlide.priceText && (
                      <div className="leading-tight">
                        <span className="block text-[11px] text-white/80">
                          Chỉ từ
                        </span>
                        <span className="price-text text-lg font-bold text-white">
                          {activeSlide.priceText}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Link>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Slide trước"
                  onClick={handlePrev}
                  className="absolute left-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-foreground shadow-card transition-colors hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CaretLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Slide tiếp theo"
                  onClick={handleNext}
                  className="absolute right-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-surface text-foreground shadow-card transition-colors hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CaretRight className="h-4 w-4" weight="bold" aria-hidden="true" />
                </button>

                <div
                  role="tablist"
                  aria-label="Chọn slide"
                  className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-pill bg-black/45 px-2.5 py-1"
                >
                  {slides.map((s, idx) => {
                    const active = idx === slideIndex % slides.length;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => setSlideIndex(idx)}
                        className={cn(
                          "h-2 rounded-pill transition-all cursor-pointer",
                          active
                            ? "w-5 bg-white"
                            : "w-2 bg-white/55 hover:bg-white/80"
                        )}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
