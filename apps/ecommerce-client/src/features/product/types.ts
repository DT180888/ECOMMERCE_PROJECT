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

export interface CreateReviewPayload {
  rating: number;
  title?: string;
  content?: string;
}
