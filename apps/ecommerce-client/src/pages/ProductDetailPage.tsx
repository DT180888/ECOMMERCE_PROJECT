import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Handbag, Minus, Package, Plus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { formatVND } from "@/lib/format";
import { useSmartCart } from "@/features/cart";
import { WishlistButton } from "@/features/wishlist";
import {
  ProductCard,
  useCategoryBreadcrumb,
  useProductsList,
} from "@/features/catalog";
import {
  ImageGallery,
  ProductSpecs,
  ReviewsSection,
  SkuSelector,
  useProductDetail,
  type SkuItem,
} from "@/features/product";

function parseProductIdFromSlugId(slugId: string | undefined): number | null {
  if (!slugId) return null;
  const match = slugId.match(/^(?:.*-)?(\d+)$/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export default function ProductDetailPage() {
  const { slugId } = useParams();
  const productId = parseProductIdFromSlugId(slugId);

  const productQuery = useProductDetail(productId);
  const product = productQuery.data;

  const primaryCategoryId = product?.categoryIds[0] ?? null;
  const breadcrumbQuery = useCategoryBreadcrumb(primaryCategoryId);
  const breadcrumbs = breadcrumbQuery.data?.items ?? [];
  const relatedSlug = breadcrumbs[breadcrumbs.length - 1]?.slug;
  const relatedQuery = useProductsList({
    categorySlug: relatedSlug || undefined,
    size: 5,
    sortBy: "created_desc",
  });
  const relatedProducts = useMemo(
    () =>
      (relatedQuery.data?.items ?? [])
        .filter((item) => item.productId !== product?.productId)
        .slice(0, 4),
    [relatedQuery.data?.items, product?.productId]
  );

  const { addItem, isAdding } = useSmartCart();
  const [selectedSku, setSelectedSku] = useState<SkuItem | null>(null);
  const [quantity, setQuantity] = useState(1);

  const activeSkus = useMemo(
    () => (product?.skus ?? []).filter((s) => s.isActive),
    [product?.skus]
  );

  // Auto-select first in-stock SKU when product loads
  useEffect(() => {
    if (activeSkus.length === 0) {
      setSelectedSku(null);
      return;
    }
    const firstInStock = activeSkus.find((s) => s.available > 0);
    setSelectedSku(firstInStock ?? activeSkus[0]);
    setQuantity(1);
  }, [product?.productId, activeSkus]);

  if (!productId) {
    return (
      <div className="store-container py-10">
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="Đường dẫn sản phẩm không hợp lệ"
          action={
            <Button asChild variant="outline">
              <Link to="/catalog">Quay lại danh mục</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (productQuery.isLoading) {
    return (
      <div className="store-container pt-0 pb-12 sm:py-4 md:py-5 lg:py-6">
        <div className="mobile-bleed-surface grid gap-8 border-t-0 p-4 sm:border-t sm:p-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Skeleton className="aspect-square w-full rounded-md" />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-5 w-24 rounded-sm" />
            <Skeleton className="h-8 w-3/4 rounded-md" />
            <Skeleton className="h-7 w-36 rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="store-container py-10">
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title="Không tìm thấy sản phẩm"
          description="Sản phẩm này có thể đã ngừng kinh doanh hoặc bị gỡ khỏi hệ thống."
          action={
            <Button asChild variant="outline">
              <Link to="/catalog">Khám phá sản phẩm khác</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const currentSku = selectedSku ?? activeSkus[0] ?? null;
  const availableStock = currentSku?.available ?? 0;
  const isOutOfStock = !currentSku || availableStock <= 0;
  const maxQty = Math.min(20, Math.max(1, availableStock));
  const primaryImage =
    product.images.find((i) => i.isPrimary)?.url ?? product.images[0]?.url;

  const handleAddToCart = async () => {
    if (!currentSku || isOutOfStock) return;
    const skuLabel =
      currentSku.options.length > 0
        ? currentSku.options.map((o) => o.value).join(" / ")
        : currentSku.skuCode;

    await addItem({
      skuId: currentSku.skuId,
      productId: product.productId,
      productSlug: product.slug,
      productName: product.name,
      skuName: skuLabel,
      skuCode: currentSku.skuCode,
      imageUrl: primaryImage,
      unitPrice: currentSku.priceMinor,
      availableStock: currentSku.available,
      quantity,
    });
  };

  const breadcrumbItems = [
    { label: "Sản phẩm", to: "/catalog" },
    ...breadcrumbs.map((crumb) => ({
      label: crumb.name,
      to: `/catalog?categorySlug=${encodeURIComponent(crumb.slug)}`,
    })),
    { label: product.name },
  ];

  return (
    <div className="store-container flex flex-col gap-6 pt-0 pb-12 sm:py-4 md:gap-8 md:py-5 lg:py-6">
      <PageBreadcrumb items={breadcrumbItems} />

      {/* Main Product Section */}
      <div className="mobile-bleed-surface grid gap-8 border-t-0 p-4 sm:border-t sm:p-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <ImageGallery
            images={product.images}
            productName={product.name}
            activeSkuCode={currentSku?.skuCode}
          />
        </div>

        <div className="space-y-5 lg:col-span-6 lg:sticky lg:top-20">
          <div className="space-y-2 border-b border-border pb-4">
            {product.brandName && (
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {product.brandName}
              </p>
            )}
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="price-text text-2xl font-bold text-primary">
                {formatVND(currentSku?.priceMinor ?? 0)}
              </span>
              {isOutOfStock ? (
                <Badge variant="neutral">Hết hàng</Badge>
              ) : (
                <Badge variant="success" className="price-text">
                  Còn {availableStock} sản phẩm
                </Badge>
              )}
            </div>
          </div>

          <SkuSelector
            skus={product.skus}
            selectedSkuId={currentSku?.skuId ?? null}
            onSelectSku={(sku) => {
              setSelectedSku(sku);
              setQuantity(1);
            }}
          />

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3">
              <div className="inline-flex h-11 items-center rounded-md border border-border bg-surface">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-full w-11 items-center justify-center rounded-l-md text-foreground-muted transition-colors hover:text-foreground disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="price-text min-w-[36px] text-center text-sm font-semibold text-foreground">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={isOutOfStock || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="inline-flex h-full w-11 items-center justify-center rounded-r-md text-foreground-muted transition-colors hover:text-foreground disabled:opacity-35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={isOutOfStock || isAdding}
                onClick={handleAddToCart}
                className="price-text order-last basis-full sm:order-none sm:basis-auto sm:flex-1"
              >
                <Handbag className="h-4 w-4" aria-hidden="true" />
                {isOutOfStock
                  ? "Tạm hết hàng"
                  : isAdding
                    ? "Đang thêm..."
                    : `Thêm vào giỏ · ${formatVND(
                        (currentSku?.priceMinor ?? 0) * quantity
                      )}`}
              </Button>

              <div className="ml-auto sm:ml-0">
                <WishlistButton
                  variant="outline"
                  item={{
                    productId: product.productId,
                    slug: product.slug,
                    name: product.name,
                    brandName: product.brandName,
                    imageUrl: primaryImage,
                    minPrice: currentSku?.priceMinor ?? 0,
                    inStock: !isOutOfStock,
                  }}
                />
              </div>
            </div>

            {currentSku && (
              <p className="text-xs text-foreground-subtle">
                Mã SKU:{" "}
                <span className="price-text font-medium text-foreground">
                  {currentSku.skuCode}
                </span>
              </p>
            )}
          </div>

          <ProductSpecs
            description={product.description}
            attributes={product.attributes}
          />
        </div>
      </div>

      {/* Reviews */}
      <ReviewsSection productId={product.productId} />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mobile-gutter space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Sản phẩm cùng danh mục
            </h2>
            {relatedSlug && (
              <Link
                to={`/catalog?categorySlug=${encodeURIComponent(relatedSlug)}`}
                className="rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Xem thêm →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.productId} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
