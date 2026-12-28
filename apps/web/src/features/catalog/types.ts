export interface HeroSlideAssetDetail {
  type: string;
  url: string;
}

export interface HeroSlideAssets {
  fullscreenDesktop?: HeroSlideAssetDetail;
  fullscreenMobile?: HeroSlideAssetDetail;
  bannerDesktop?: HeroSlideAssetDetail;
  bannerMobile?: HeroSlideAssetDetail;
}

export interface HeroSlideDto {
  id: number;
  brandText: string;
  titleText: string;
  tagText: string | null;
  priceText: string | null;
  actionUrl: string;
  sortOrder: number;
  isActive: boolean;
  assets: HeroSlideAssets;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface CategoryTreeNode {
  categoryId: number;
  name: string;
  slug: string;
  parentId: number | null;
  isFeatured: boolean;
  imageUrl: string | null;
  createdAt: string;
  productCount: number;
  children: CategoryTreeNode[];
}

export interface FeaturedCategoryDto {
  categoryId: number;
  name: string;
  slug: string;
  img: string;
  productCountText: string;
}

export interface CategoryDetailDto {
  categoryId: number;
  name: string;
  slug: string;
  parentId: number | null;
  createdAt: string;
  isFeatured: boolean;
  imageUrl: string | null;
  productCount: number;
  childCount: number;
}

export interface BreadcrumbItemDto {
  categoryId: number;
  name: string;
  slug: string;
}

export interface BrandDto {
  brandId: number;
  name: string;
  slug: string;
  createdAt: string;
}

export interface CollectionDto {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
}

export interface CategoryBriefDto {
  categoryId: number;
  name: string;
  slug: string;
}

export interface CollectionBriefDto {
  collectionId: number;
  name: string;
  slug: string;
}

export interface PromotionBriefDto {
  promotionId: number;
  code: string | null;
  name: string;
  type: number;
  value: number;
}

export interface ProductListItemDto {
  productId: number;
  name: string;
  slug: string;
  description: string | null;
  status: number;
  brandId: number | null;
  brandName: string | null;
  minPriceMinor: number;
  maxPriceMinor: number;
  thumbnailUrl: string | null;
  skuCount: number;
  defaultSkuId?: number | null;
  defaultSkuCode?: string | null;
  defaultSkuAvailable?: number;
  categories?: CategoryBriefDto[] | null;
  collections?: CollectionBriefDto[] | null;
  promotions?: PromotionBriefDto[] | null;
}

export interface FilterAttributeDto {
  attributeId: number;
  name: string;
  slug: string;
  unit: string | null;
  values: string[];
}

export interface ProductFiltersResponse {
  attributes: FilterAttributeDto[];
}

export interface CatalogQueryParams {
  keyword?: string;
  categorySlug?: string;
  brandSlug?: string;
  collectionSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  hasPromotion?: boolean;
  promotionId?: number;
  attrs?: string;
  page?: number;
}

export interface SkuOptionItem {
  attributeId: number;
  attributeName: string;
  attributeSlug: string;
  value: string;
}

export interface SkuItem {
  skuId: number;
  skuCode: string;
  priceMinor: number;
  isActive: boolean;
  options: SkuOptionItem[];
  quantityOnHand: number;
  quantityReserved: number;
  available: number;
}

export interface ProductImageItem {
  imageId: number;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
  skuCode: string | null;
}

export interface ProductAttrItem {
  attributeId: number;
  attributeName: string;
  valueText: string | null;
  valueNumber: number | null;
  valueBool: boolean | null;
}

export interface ProductDetailDto {
  productId: number;
  name: string;
  slug: string;
  description: string | null;
  status: number;
  brandId: number | null;
  brandName: string | null;
  skus: SkuItem[];
  images: ProductImageItem[];
  categoryIds: number[];
  collectionIds: number[];
  attributes: ProductAttrItem[];
}

export interface ReviewDto {
  reviewId: number;
  userId: string;
  reviewerName: string;
  rating: number;
  title: string | null;
  content: string | null;
  createdAt: string;
  replyMessage?: string | null;
  repliedByName?: string | null;
  repliedAt?: string | null;
}

export interface ProductReviewsResponse {
  averageRating: number;
  totalReviews: number;
  ratingCounts: Record<string, number>;
  items: ReviewDto[];
  page: number;
  size: number;
  totalFiltered: number;
}
