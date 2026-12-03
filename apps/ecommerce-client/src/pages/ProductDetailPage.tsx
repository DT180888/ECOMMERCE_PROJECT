import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CaretRight, Handbag, Minus, Package, Plus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatVND } from "@/lib/format";
import { useSmartCart } from "@/features/cart";
import { WishlistButton } from "@/features/wishlist";
import { useCategoryBreadcrumb } from "@/features/catalog";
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
      <div className="store-container py-12">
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
      <div className="store-container py-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-[3/4] w-full rounded-xl" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="store-container py-12">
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

  return (
    <div className="store-container py-8 lg:py-12 space-y-14">
      {/* Hierarchical Breadcrumb */}
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-1.5 text-xs text-foreground-muted"
      >
        <Link to="/" className="hover:text-foreground">
          Trang chủ
        </Link>
        <CaretRight className="h-3 w-3 text-foreground-subtle" aria-hidden="true" />
        <Link to="/catalog" className="hover:text-foreground">
          Sản phẩm
        </Link>
        {breadcrumbs.map((crumb) => (
          <span key={crumb.categoryId} className="inline-flex items-center gap-1.5">
            <CaretRight className="h-3 w-3 text-foreground-subtle" aria-hidden="true" />
            <Link
              to={`/catalog?categorySlug=${encodeURIComponent(crumb.slug)}`}
              className="hover:text-foreground"
            >
              {crumb.name}
            </Link>
          </span>
        ))}
        <CaretRight className="h-3 w-3 text-foreground-subtle" aria-hidden="true" />
        <span className="truncate font-medium text-foreground">
          {product.name}
        </span>
      </nav>

      {/* Main Product Section */}
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <ImageGallery
            images={product.images}
            productName={product.name}
            activeSkuCode={currentSku?.skuCode}
          />
        </div>

        <div className="space-y-6 lg:col-span-5 lg:sticky lg:top-24">
          <div className="space-y-2 border-b border-border pb-5">
            {product.brandName && (
              <p className="text-sm font-medium text-foreground-muted">
                {product.brandName}
              </p>
            )}
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="price-text text-2xl font-semibold text-foreground">
                {formatVND(currentSku?.priceMinor ?? 0)}
              </span>
              {isOutOfStock ? (
                <Badge variant="neutral">Hết hàng</Badge>
              ) : (
                <Badge variant="success">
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
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-border bg-surface">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-foreground-muted hover:text-foreground disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="price-text min-w-[36px] text-center text-sm font-medium text-foreground">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={isOutOfStock || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-foreground-muted hover:text-foreground disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={isOutOfStock || isAdding}
                onClick={handleAddToCart}
                className="flex-1"
              >
                <Handbag className="h-4 w-4" aria-hidden="true" />
                {isOutOfStock
                  ? "Tạm hết hàng"
                  : isAdding
                    ? "Đang thêm..."
                    : "Thêm vào giỏ hàng"}
              </Button>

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

            {currentSku && (
              <p className="text-xs text-foreground-subtle">
                Mã SKU: <span className="font-medium">{currentSku.skuCode}</span>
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
    </div>
  );
}
