import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { buildImgSrc } from "@/lib/media";
import { formatVND } from "@/lib/format";
import { loadHomeStage } from "@/features/catalog/server/catalog-loader";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { BentoQuickStage } from "@/features/home/BentoQuickStage";

export const revalidate = 60;

export default async function HomePage() {
  const {
    heroSlides,
    featuredCategories,
    collections,
    activePromotions,
    products,
  } = await loadHomeStage();

  const quickProducts = products.slice(0, 4);

  return (
    <div className="store-container flex flex-col gap-12 py-6 pb-20 sm:gap-14 sm:py-8">
      {/* First Viewport: Depachika Dispatch Board + Live 1-Tap Counter */}
      <BentoQuickStage
        heroSlide={heroSlides[0] ?? null}
        quickProducts={quickProducts}
        featuredPromo={activePromotions[0] ?? null}
      />

      {/* Open Pantry Categories (Unboxed Tonal Mats) */}
      {featuredCategories.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg sm:text-2xl">
              Gian hàng theo nhóm
            </h2>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              Mở toàn bộ danh mục
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3.5 sm:grid-cols-6 sm:gap-5">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.categoryId}
                href={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col gap-2.5"
              >
                <div className="aspect-[4/3.6] w-full overflow-hidden rounded-2xl bg-surface-subtle p-2 transition-colors group-hover:bg-surface-hover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={buildImgSrc(cat.img)}
                    alt={cat.name}
                    className="h-full w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-0.5">
                  <p className="line-clamp-1 text-sm font-semibold text-fg transition-colors group-hover:text-primary">
                    {cat.name}
                  </p>
                  <p className="text-xs text-fg-subtle">
                    {cat.productCountText}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Perforated Coupon Ribbon (Active Promotions) */}
      {activePromotions.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg sm:text-2xl">
              Vé ưu đãi &amp; Giờ vàng đang mở
            </h2>
            <Link
              href="/promotions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              Lưu mã vào ví
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activePromotions.slice(0, 3).map((promo) => {
              const valueText =
                promo.type === 0
                  ? `-${promo.value}%`
                  : promo.type === 2
                    ? `Mua ${promo.buyQuantity ?? 1}+${promo.getQuantity ?? 1}`
                    : promo.type === 3
                      ? "Combo"
                      : `-${formatVND(promo.value)}`;

              return (
                <Link
                  key={promo.promotionId}
                  href={`/catalog?promotionId=${promo.promotionId}`}
                  className="group relative grid grid-cols-[108px_1fr] overflow-hidden rounded-2xl bg-surface transition-colors hover:bg-primary-soft/50"
                >
                  <div className="relative flex flex-col items-center justify-center border-r border-dashed border-border-strong bg-promo-soft/75 px-2 py-4 text-center">
                    <span className="pointer-events-none absolute -right-2 -top-2 h-4 w-4 rounded-full bg-bg" />
                    <span className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-bg" />
                    <span className="tabular-nums font-display text-lg font-extrabold tracking-tight text-promo">
                      {valueText}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-fg transition-colors group-hover:text-primary">
                        {promo.name}
                      </p>
                      {promo.code ? (
                        <p className="mt-1 inline-block rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-semibold text-fg">
                          {promo.code}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-fg-subtle">
                          Trừ trực tiếp trên kệ
                        </p>
                      )}
                    </div>
                    <ArrowRight
                      size={16}
                      weight="bold"
                      className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Editorial Curated Collections */}
      {collections.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg sm:text-2xl">
            Tuyển chọn theo bữa &amp; nhu cầu
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.slice(0, 3).map((col, idx) => (
              <Link
                key={col.id}
                href={`/catalog?collectionSlug=${encodeURIComponent(col.slug)}`}
                className={`group flex items-center gap-4 rounded-2xl p-4 transition-colors ${
                  idx === 0
                    ? "bg-shell text-shell-fg hover:bg-shell-elevated"
                    : "bg-surface-subtle text-fg hover:bg-surface-hover"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={buildImgSrc(col.coverImageUrl)}
                  alt={col.name}
                  className="h-20 w-20 shrink-0 rounded-xl bg-surface object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate font-display text-base font-bold tracking-[-0.01em] ${
                      idx === 0
                        ? "text-shell-fg group-hover:text-accent"
                        : "text-fg group-hover:text-primary"
                    }`}
                  >
                    {col.name}
                  </p>
                  {col.description && (
                    <p
                      className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                        idx === 0 ? "text-shell-muted" : "text-fg-muted"
                      }`}
                    >
                      {col.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Open Depachika Fresh Arrivals Grid */}
      <section className="space-y-5 border-t border-border pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg sm:text-2xl">
            Lô hàng mới vừa lên kệ
          </h2>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            Xem tất cả sản phẩm
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:gap-x-5 xl:gap-y-9">
          {products.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
