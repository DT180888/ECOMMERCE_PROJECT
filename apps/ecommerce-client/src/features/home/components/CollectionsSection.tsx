import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import type { CollectionDto } from "@/features/catalog";

export interface CollectionsSectionProps {
  collections: CollectionDto[];
}

export function CollectionsSection({ collections }: CollectionsSectionProps) {
  if (collections.length === 0) return null;

  const visibleCollections = collections.slice(0, 3);

  return (
    <section aria-label="Bộ sưu tập ưu đãi">
      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:px-0 md:grid md:grid-cols-3 md:gap-4">
        {visibleCollections.map((col, idx) => {
          const isHighlighted = idx === 0;
          return (
            <Link
              key={col.id}
              to={`/catalog?collectionSlug=${encodeURIComponent(col.slug)}`}
              className={`group card-lift relative flex min-h-[156px] min-w-[82vw] shrink-0 snap-start items-center justify-between gap-4 overflow-hidden rounded-lg border border-border p-5 transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[320px] md:min-w-0 ${
                isHighlighted ? "bg-primary-soft" : "bg-surface"
              }`}
            >
              <div className="flex min-w-0 flex-1 flex-col justify-between space-y-2">
                <p className="line-clamp-2 text-base font-bold leading-snug text-foreground sm:text-lg">
                  {col.name}
                </p>
                <p className="line-clamp-2 text-xs font-medium text-primary">
                  {col.description || "Ưu đãi chọn lọc hôm nay"}
                </p>
                <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-foreground-muted transition-colors group-hover:text-primary">
                  <span>Xem bộ sưu tập</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>

              <img
                src={buildImgSrc(col.coverImageUrl)}
                alt={col.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="photo-zoom h-28 w-28 shrink-0 rounded-md object-cover sm:h-32 sm:w-32"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
