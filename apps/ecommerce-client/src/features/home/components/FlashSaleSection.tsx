import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CaretRight, Lightning } from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard, useProductsList } from "@/features/catalog";

function getRemainingSecondsToMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

export function FlashSaleSection() {
  const promoQuery = useProductsList({
    hasPromotion: true,
    size: 5,
    sortBy: "created_desc",
  });

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getRemainingSecondsToMidnight()
  );

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft(getRemainingSecondsToMidnight());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const promoItems = promoQuery.data?.items ?? [];

  if (!promoQuery.isLoading && promoItems.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Ưu đãi Flash Sale"
      className="grid grid-cols-1 gap-4 lg:grid-cols-[236px_1fr] lg:items-stretch"
    >
      {/* Left Anchor Countdown Card (Compact horizontal bar on < lg, vertical sidebar on >= lg) */}
      <div className="flex items-center justify-between gap-3 rounded-none bg-primary px-4 py-3 text-primary-foreground shadow-card sm:rounded-lg lg:flex-col lg:items-stretch lg:justify-between lg:p-5">
        <div className="flex min-w-0 items-center gap-2.5 lg:block lg:space-y-2">
          <div className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold tracking-tight sm:text-base lg:text-lg">
            <Lightning className="h-4 w-4 text-amber-300 lg:h-5 lg:w-5" weight="fill" aria-hidden="true" />
            <span>Flash Sale</span>
          </div>
          <p className="hidden text-xs leading-relaxed text-primary-foreground/85 lg:block">
            Ưu đãi chớp nhoáng
            <br />
            Giá tốt mỗi ngày
          </p>

          {/* Compact inline timer (< lg) */}
          <div
            aria-label={`Còn lại ${hours} giờ ${minutes} phút ${seconds} giây`}
            className="flex items-center gap-1 lg:hidden"
          >
            {[hours, minutes, seconds].map((unit, idx) => (
              <span key={idx} className="inline-flex items-center gap-1">
                {idx > 0 && (
                  <span className="text-xs font-bold text-primary-foreground/80" aria-hidden="true">
                    :
                  </span>
                )}
                <span className="price-text inline-flex h-6 min-w-[26px] items-center justify-center rounded bg-white px-1.5 text-xs font-bold text-primary shadow-sm">
                  {unit}
                </span>
              </span>
            ))}
          </div>
        </div>

        <Link
          to="/catalog?hasPromotion=true"
          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-primary-foreground/95 transition-colors hover:text-white lg:hidden"
        >
          <span>Xem tất cả</span>
          <CaretRight className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
        </Link>

        {/* Full 3-box timer (>= lg) */}
        <div
          aria-label={`Còn lại ${hours} giờ ${minutes} phút ${seconds} giây`}
          className="hidden lg:my-5 lg:grid lg:grid-cols-3 lg:gap-2 lg:text-center"
        >
          <div className="rounded-md bg-white px-2 py-2.5 text-foreground shadow-sm">
            <div className="price-text text-lg font-bold leading-none text-primary">
              {hours}
            </div>
            <div className="mt-1 text-[10px] font-medium text-foreground-muted">
              Giờ
            </div>
          </div>
          <div className="rounded-md bg-white px-2 py-2.5 text-foreground shadow-sm">
            <div className="price-text text-lg font-bold leading-none text-primary">
              {minutes}
            </div>
            <div className="mt-1 text-[10px] font-medium text-foreground-muted">
              Phút
            </div>
          </div>
          <div className="rounded-md bg-white px-2 py-2.5 text-foreground shadow-sm">
            <div className="price-text text-lg font-bold leading-none text-primary">
              {seconds}
            </div>
            <div className="mt-1 text-[10px] font-medium text-foreground-muted">
              Giây
            </div>
          </div>
        </div>

        <Link
          to="/catalog?hasPromotion=true"
          className="btn-press hidden h-10 w-full items-center justify-center rounded-md bg-white px-3 text-xs font-bold text-primary transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:inline-flex"
        >
          Xem ưu đãi Flash Sale
        </Link>
      </div>

      {/* Right 5-Column Product Row */}
      {promoQuery.isLoading ? (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="space-y-2.5 rounded-lg border border-border bg-surface p-3"
            >
              <Skeleton className="aspect-square w-full rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mobile-gutter grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5">
          {promoItems.slice(0, 5).map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
