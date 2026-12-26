import { Link } from "react-router-dom";
import { DotsThree, Tag } from "@phosphor-icons/react";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";

export interface CategoryCardItem {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  countLabel: string;
}

export interface CategoryIndexSectionProps {
  categories: CategoryCardItem[];
}

export function CategoryIndexSection({ categories }: CategoryIndexSectionProps) {
  if (categories.length === 0) return null;

  const displayCategories = categories.slice(0, 9);

  return (
    <section aria-label="Danh mục nổi bật">
      <div className="no-scrollbar flex items-start justify-between gap-3 overflow-x-auto px-4 py-1 sm:px-0">
        {displayCategories.map((cat) => (
          <Link
            key={cat.id}
            to={`/catalog?categorySlug=${encodeURIComponent(cat.slug)}`}
            className="group card-lift flex w-16 shrink-0 flex-col items-center text-center sm:w-24"
          >
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-surface shadow-card transition-colors group-hover:border-primary sm:h-20 sm:w-20">
              {cat.imageUrl ? (
                <img
                  src={buildImgSrc(cat.imageUrl)}
                  alt={cat.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="photo-zoom h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Tag className="h-6 w-6" weight="duotone" aria-hidden="true" />
                </div>
              )}
            </div>
            <span className="mt-2 line-clamp-2 text-[9px] sm:text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
              {cat.name}
            </span>
          </Link>
        ))}

        <Link
          to="/catalog"
          className="group card-lift flex w-20 shrink-0 flex-col items-center text-center sm:w-24"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-surface text-foreground-muted shadow-card transition-colors group-hover:border-primary group-hover:text-primary sm:h-20 sm:w-20">
            <DotsThree className="h-7 w-7" weight="bold" aria-hidden="true" />
          </div>
          <span className="mt-2 text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            Xem thêm
          </span>
        </Link>
      </div>
    </section>
  );
}
