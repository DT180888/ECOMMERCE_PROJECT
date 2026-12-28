import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { buildImgSrc } from "@/lib/media";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { loadProductStage } from "@/features/catalog/server/catalog-loader";
import { ProductPurchaseWorkspace } from "@/features/product/components/ProductPurchaseWorkspace";
import { ProductSpecs } from "@/features/product/components/ProductSpecs";
import { ReviewsSection } from "@/features/product/components/ReviewsSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugId: string }>;
}): Promise<Metadata> {
  const { slugId } = await params;
  const stage = await loadProductStage(slugId);
  if (!stage) {
    return { title: "Không tìm thấy sản phẩm" };
  }

  const primaryImg = stage.product.images[0]?.url;
  return {
    title: stage.product.name,
    description:
      stage.product.description?.slice(0, 155) ||
      `Đặt ${stage.product.name} xuất kho chuẩn lô hạn dùng FEFO, giao nhanh 30–60 phút tại SạpMới.`,
    openGraph: {
      title: stage.product.name,
      description: stage.product.description?.slice(0, 155) || undefined,
      images: primaryImg ? [buildImgSrc(primaryImg)] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slugId: string }>;
}) {
  const { slugId } = await params;
  const stage = await loadProductStage(slugId);

  if (!stage) {
    notFound();
  }

  const { product, breadcrumbs, reviews, relatedProducts } = stage;

  const breadcrumbItems = [
    ...breadcrumbs.map((b) => ({
      label: b.name,
      href: `/catalog?categorySlug=${encodeURIComponent(b.slug)}`,
    })),
    { label: product.name },
  ];

  return (
    <div className="store-container flex flex-col gap-10 py-5 pb-16 sm:py-7">
      <PageBreadcrumb items={breadcrumbItems} />

      <ProductPurchaseWorkspace product={product} />

      <ProductSpecs attributes={product.attributes} />

      <ReviewsSection productId={product.productId} initialData={reviews} />

      {relatedProducts.length > 0 && (
        <section className="space-y-5 border-t border-border pt-10">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg sm:text-2xl">
            Cùng gian hàng
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:gap-x-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.productId} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
