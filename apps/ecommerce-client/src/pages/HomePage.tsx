import { useMemo, useState } from "react";
import {
  useCategoryTree,
  useCollections,
  useFeaturedCategories,
  useHeroSlides,
  useProductsList,
} from "@/features/catalog";
import { HomeHeroBlock } from "@/features/home/components/HomeHeroBlock";
import { TrustStrip } from "@/features/home/components/TrustStrip";
import { FlashSaleSection } from "@/features/home/components/FlashSaleSection";
import { NewArrivalsSection } from "@/features/home/components/NewArrivalsSection";
import { CollectionsSection } from "@/features/home/components/CollectionsSection";
import {
  CategoryIndexSection,
  type CategoryCardItem,
} from "@/features/home/components/CategoryIndexSection";
import { CategoryShelvesSection } from "@/features/home/components/CategoryShelvesSection";

export default function HomePage() {
  const heroQuery = useHeroSlides();
  const featuredCatsQuery = useFeaturedCategories();
  const categoryTreeQuery = useCategoryTree();
  const collectionsQuery = useCollections();

  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("");

  const productsQuery = useProductsList({
    sortBy: "created_desc",
    size: 10,
    categorySlug: selectedCategorySlug || undefined,
  });

  const slides = heroQuery.data?.items ?? [];
  const treeCats = useMemo(
    () => categoryTreeQuery.data ?? [],
    [categoryTreeQuery.data]
  );
  const products = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items]
  );
  const collections = collectionsQuery.data?.items ?? [];

  const quickFilterCategories = useMemo(
    () =>
      treeCats
        .filter((c) => c.productCount > 0 || (c.children?.length ?? 0) > 0)
        .slice(0, 5),
    [treeCats]
  );

  const categoryCards = useMemo<CategoryCardItem[]>(() => {
    const featuredCats = featuredCatsQuery.data ?? [];
    if (featuredCats.length > 0) {
      return featuredCats.slice(0, 9).map((c) => ({
        id: c.categoryId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.img || null,
        countLabel: c.productCountText,
      }));
    }
    return treeCats
      .filter((c) => c.productCount > 0 || (c.children?.length ?? 0) > 0)
      .slice(0, 9)
      .map((c) => ({
        id: c.categoryId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.imageUrl,
        countLabel: `${c.productCount} sản phẩm`,
      }));
  }, [featuredCatsQuery.data, treeCats]);

  return (
    <div className="store-container space-y-4 pb-12 pt-0 sm:space-y-6 sm:py-5 lg:space-y-8 lg:py-6">
      <div className="space-y-0 sm:space-y-6 lg:space-y-8">
        <HomeHeroBlock
          slides={slides}
          isSlidesLoading={heroQuery.isLoading}
          categories={treeCats}
          isCategoriesLoading={categoryTreeQuery.isLoading}
        />

        <TrustStrip />
      </div>

      <CategoryIndexSection categories={categoryCards} />

      <FlashSaleSection />

      <CollectionsSection collections={collections} />

      <NewArrivalsSection
        products={products}
        isLoading={productsQuery.isLoading}
        quickFilterCategories={quickFilterCategories}
        selectedCategorySlug={selectedCategorySlug}
        onSelectCategory={setSelectedCategorySlug}
      />

      <CategoryShelvesSection categories={quickFilterCategories} />
    </div>
  );
}
