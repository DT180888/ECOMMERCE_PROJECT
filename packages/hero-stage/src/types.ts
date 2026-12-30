import type * as React from "react";

export type HeroStageThemeTone = "nori" | "crimson" | "botanical";

export type HeroStageImageMode = "auto" | "split" | "bleed";

export type HeroStageSourceType =
  | "default"
  | "promotion"
  | "collection"
  | "category"
  | "brand"
  | "manual"
  | "fresh_batch"
  | "fefo_clearance"
  | "best_selling";

export interface HeroStageAssetDetail {
  type: string;
  url: string;
}

export interface HeroStageAssets {
  fullscreenDesktop?: HeroStageAssetDetail | null;
  fullscreenMobile?: HeroStageAssetDetail | null;
  bannerDesktop?: HeroStageAssetDetail | null;
  bannerMobile?: HeroStageAssetDetail | null;
}

export interface HeroStageShowcase {
  templateKey: string;
  themeTone: HeroStageThemeTone;
  imageMode?: HeroStageImageMode | null;
  sourceType: HeroStageSourceType;
  promotionId?: number | null;
  collectionId?: number | null;
  categoryId?: number | null;
  brandId?: number | null;
  pinnedProductIds: number[];
  quickBuyLimit: number;
  ctaText?: string | null;
  trayTitle?: string | null;
}

export interface HeroStageCampaignMeta {
  badgeText?: string | null;
  promoType?: number | null;
  promoValue?: number | null;
  buyQuantity?: number | null;
  getQuantity?: number | null;
  dailyStartTime?: string | null;
  dailyEndTime?: string | null;
  windowState: "always" | "active" | "upcoming" | "ended";
  resolvedActionUrl: string;
  sourceName?: string | null;
}

export interface HeroStageProductItem {
  productId: number;
  name: string;
  slug: string;
  minPriceMinor: number;
  maxPriceMinor?: number;
  thumbnailUrl?: string | null;
  skuCount: number;
  defaultSkuId?: number | null;
  defaultSkuCode?: string | null;
  defaultSkuAvailable?: number;
  effectivePriceMinor?: number | null;
  autoBadgeText?: string | null;
}

export interface HeroStageSlide {
  id: number;
  brandText: string;
  titleText: string;
  tagText?: string | null;
  priceText?: string | null;
  actionUrl: string;
  sortOrder?: number;
  isActive?: boolean;
  assets: HeroStageAssets;
  showcase?: HeroStageShowcase | null;
  campaignMeta?: HeroStageCampaignMeta | null;
  quickProducts?: HeroStageProductItem[] | null;
  totalMatchedProducts?: number | null;
}

export interface HeroStageLinkProps {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export interface HeroStageProps {
  slides: HeroStageSlide[];
  fallbackProducts?: HeroStageProductItem[];
  activeIndex?: number;
  onActiveIndexChange?: (nextIndex: number) => void;
  autoRotate?: boolean;
  resolveImageSrc: (url?: string | null) => string;
  renderLink?: (props: HeroStageLinkProps) => React.ReactNode;
  getSkuQty?: (skuId: number) => number;
  onAddSku?: (item: HeroStageProductItem, effectivePrice: number) => void | Promise<void>;
  onSetSkuQty?: (skuId: number, nextQty: number) => void | Promise<void>;
  onAddCombo?: (items: HeroStageProductItem[]) => void | Promise<void>;
  isMutatingCart?: boolean;
  isAddingCombo?: boolean;
  isLoadingProducts?: boolean;
  emptyProductsText?: string;
  posterEmptySlot?: React.ReactNode;
}
