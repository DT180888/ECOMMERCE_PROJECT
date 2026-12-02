import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Shirt, 
  Scissors, 
  Footprints, 
  Crown, 
  ShoppingBag, 
  Sparkles, 
  ArrowUpRight,
  LucideIcon 
} from "lucide-react";
import { useFeaturedCategories, useCategoryTree } from "@hooks/useCategory";

/**
 * Interface định nghĩa dữ liệu cho từng thẻ danh mục khám phá nhanh dạng Icon Studio Tile
 */
export interface QuickCategoryItem {
  id: string;
  name: string;
  subtitle: string;
  slug: string;
  badgeText?: string;
  icon: LucideIcon;
  targetUrl: string;
}

function resolveCategoryIcon(slug: string, name: string): LucideIcon {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes("ao") || key.includes("áo") || key.includes("shirt") || key.includes("top")) return Shirt;
  if (key.includes("quan") || key.includes("quần") || key.includes("vay") || key.includes("váy") || key.includes("pant")) return Scissors;
  if (key.includes("giay") || key.includes("giày") || key.includes("dep") || key.includes("dép") || key.includes("shoe")) return Footprints;
  if (key.includes("mu") || key.includes("mũ") || key.includes("non") || key.includes("nón") || key.includes("hat")) return Crown;
  if (key.includes("tui") || key.includes("túi") || key.includes("phu-kien") || key.includes("phụ kiện") || key.includes("bag")) return ShoppingBag;
  return Sparkles;
}

/**
 * Fallback 6 nhóm mặt hàng thời trang chủ lực dùng đúng query `categorySlug`
 */
const FALLBACK_QUICK_CATEGORIES: QuickCategoryItem[] = [
  {
    id: "cat-tops",
    name: "Áo & Sơ Mi",
    subtitle: "Tops & Shirts",
    slug: "ao",
    icon: Shirt,
    targetUrl: "/catalog?categorySlug=ao",
  },
  {
    id: "cat-bottoms",
    name: "Quần & Váy",
    subtitle: "Trousers & Skirts",
    slug: "quan",
    icon: Scissors,
    targetUrl: "/catalog?categorySlug=quan",
  },
  {
    id: "cat-footwear",
    name: "Giày & Dép",
    subtitle: "Footwear & Loafers",
    slug: "giay-dep",
    icon: Footprints,
    targetUrl: "/catalog?categorySlug=giay-dep",
  },
  {
    id: "cat-headwear",
    name: "Mũ & Nón",
    subtitle: "Hats & Caps",
    slug: "mu-non",
    icon: Crown,
    targetUrl: "/catalog?categorySlug=mu-non",
  },
  {
    id: "cat-accessories",
    name: "Túi & Phụ Kiện",
    subtitle: "Bags & Leather",
    slug: "phu-kien",
    icon: ShoppingBag,
    targetUrl: "/catalog?categorySlug=phu-kien",
  },
  {
    id: "cat-tailored",
    name: "Đồ May Đo",
    subtitle: "Suits & Tailoring",
    slug: "may-do",
    icon: Sparkles,
    targetUrl: "/catalog?categorySlug=may-do",
  },
];

export default function CategoryQuickNav() {
  const { data: featured } = useFeaturedCategories();
  const { data: tree } = useCategoryTree();

  const categories = useMemo<QuickCategoryItem[]>(() => {
    const source =
      featured && featured.length > 0
        ? featured
        : tree && tree.length > 0
          ? tree
          : null;

    if (!source || source.length === 0) {
      return FALLBACK_QUICK_CATEGORIES;
    }

    return source.slice(0, 6).map((cat) => ({
      id: `cat-${cat.categoryId}`,
      name: cat.name,
      subtitle: cat.slug.replace(/-/g, " "),
      slug: cat.slug,
      badgeText: "KHÁM PHÁ",
      icon: resolveCategoryIcon(cat.slug, cat.name),
      targetUrl: `/catalog?categorySlug=${encodeURIComponent(cat.slug)}`,
    }));
  }, [featured, tree]);

  return (
    <section 
      aria-label="Cổng khám phá danh mục thời trang nhanh"
      className="w-full py-8 sm:py-10 lg:py-12 bg-background border-b border-border/60"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 2xl:px-16">
        
        {/* =========================================================
            1. SECTION HEADER (Chuẩn Modern Editorial Typography)
           ========================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4 pb-4 border-b border-border/40">
          <div className="flex flex-col">
            <span className="text-[10px] sm:text-[11px] font-display font-medium tracking-[0.25em] uppercase text-muted-foreground mb-1">
              Phân Loại Sản Phẩm / Quick Discovery
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-foreground">
              Khám Phá Theo Nhóm Hàng
            </h2>
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-display font-medium uppercase tracking-[0.15em] text-foreground hover:text-muted-foreground transition-colors group self-start sm:self-auto"
          >
            <span>Tất Cả Danh Mục</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>

        {/* =========================================================
            2. STUDIO ICON TILES (Lưới 6 Cột Desktop / Snap Scroll Mobile)
           ========================================================= */}
        <div className="flex md:grid md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-5 overflow-x-auto pb-4 md:pb-0 scrollbar-none snap-x snap-mandatory">
          {categories.map((category) => {
            const IconComponent = category.icon;

            return (
              <Link
                key={category.id}
                to={category.targetUrl}
                className="group m-0 p-0 flex-shrink-0 w-[140px] sm:w-[170px] md:w-full snap-start flex flex-col focus:outline-none"
              >
                {/* Thẻ Studio Icon Tile (Tỷ lệ 4:3, viền hairline 1px, rounded-[2px]) */}
                <div className="relative w-full aspect-[4/3] bg-surface rounded-[2px] overflow-hidden border border-border/60 group-hover:border-foreground/40 transition-colors duration-300 flex flex-col items-center justify-center">
                  {/* Icon Hairline stroke-[1.25] siêu mảnh */}
                  <IconComponent className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.25] text-foreground transition-transform duration-300 group-hover:scale-110" />

                  {category.badgeText && (
                    <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm border border-border/60 px-1.5 py-0.5 rounded-[2px] transition-transform duration-300 group-hover:-translate-y-0.5">
                      <span className="text-[9px] font-display font-medium uppercase tracking-wider text-muted-foreground tabular-nums">
                        {category.badgeText}
                      </span>
                    </div>
                  )}

                  {/* Floating Action Arrow góc dưới (Hiện lên khi hover) */}
                  <div className="absolute bottom-2 right-2 w-6 h-6 bg-foreground text-background rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-300 shadow-none">
                    <ArrowUpRight className="w-3 h-3 stroke-[1.5]" />
                  </div>
                </div>

                {/* Thông tin danh mục (1 dòng kèm truncate) */}
                <div className="mt-2 flex flex-col select-none">
                  <h3 className="text-xs sm:text-sm font-medium tracking-tight text-foreground truncate group-hover:text-muted-foreground transition-colors duration-200">
                    {category.name}
                  </h3>
                  <span className="text-[10px] font-display uppercase tracking-[0.15em] text-muted-foreground truncate mt-0.5">
                    {category.subtitle}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}
