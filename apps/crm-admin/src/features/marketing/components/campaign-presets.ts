import type { HeroSlideShowcase } from "../api";

export type CampaignTemplateKey =
  | "combo_bundle"
  | "flash_happy_hour"
  | "bogo_deal"
  | "category_sale"
  | "product_sale"
  | "curated_collection"
  | "brand_spotlight"
  | "smart_fefo_feed";

export interface CampaignPreset {
  key: CampaignTemplateKey;
  label: string;
  shortDesc: string;
  badgePreview: string;
  layoutHint: string;
  defaultSourceType: HeroSlideShowcase["sourceType"];
  defaultThemeTone: HeroSlideShowcase["themeTone"];
  suggestedTag: string;
  suggestedCta: string;
  suggestedTrayTitle: string;
  promoTypeFilter?: number;
  promoScopeFilter?: number;
}

export const CAMPAIGN_PRESETS: CampaignPreset[] = [
  {
    key: "combo_bundle",
    label: "Combo Trọn Bộ",
    shortDesc: "Dải ảnh ghép món [+] trên Poster + nút Thêm trọn Combo",
    badgePreview: "Combo",
    layoutHint: "Nền Xanh Ngọc · Khung Studio",
    defaultSourceType: "promotion",
    defaultThemeTone: "botanical",
    suggestedTag: "Combo Tiết Kiệm",
    suggestedCta: "Xem trọn Combo",
    suggestedTrayTitle: "Thành phần trong Combo",
    promoTypeFilter: 3,
  },
  {
    key: "flash_happy_hour",
    label: "Flash Sale Giờ Vàng",
    shortDesc: "Cuống vé Đỏ Mận + đồng hồ số lớn 3 ô HH:MM:SS",
    badgePreview: "Giờ vàng",
    layoutHint: "Vé Đỏ · Đồng hồ lớn",
    defaultSourceType: "promotion",
    defaultThemeTone: "crimson",
    suggestedTag: "Flash Sale Giờ Vàng",
    suggestedCta: "Săn ngay giờ vàng",
    suggestedTrayTitle: "Món đang mở giờ vàng",
  },
  {
    key: "bogo_deal",
    label: "Mua X Tặng Y (BOGO)",
    shortDesc: "Cặp vé đôi đục lỗ [MUA X | TẶNG Y] + thanh đếm giỏ",
    badgePreview: "Mua 2+1",
    layoutHint: "Vé đôi đục lỗ · Khung Studio",
    defaultSourceType: "promotion",
    defaultThemeTone: "botanical",
    suggestedTag: "Mua X Tặng Y",
    suggestedCta: "Nhặt đủ suất tặng",
    suggestedTrayTitle: "Món áp dụng Mua X Tặng Y",
    promoTypeFilter: 2,
  },
  {
    key: "category_sale",
    label: "Danh Mục Giảm Giá",
    shortDesc: "Nền sáng Porcelain tôn màu gốc của sản phẩm nền trắng",
    badgePreview: "Sale Ngành",
    layoutHint: "Studio Nền Sáng · Tách ảnh",
    defaultSourceType: "promotion",
    defaultThemeTone: "crimson",
    suggestedTag: "Ưu đãi Ngành hàng",
    suggestedCta: "Xem toàn bộ danh mục",
    suggestedTrayTitle: "Món nổi bật đang giảm",
    promoScopeFilter: 1,
  },
  {
    key: "product_sale",
    label: "Sản Phẩm Giảm Sâu",
    shortDesc: "Khối Tem Giá Citron cỡ lớn + khung Spotlight tách ảnh",
    badgePreview: "-30%",
    layoutHint: "Tem Giá Lớn · Khung Studio",
    defaultSourceType: "promotion",
    defaultThemeTone: "crimson",
    suggestedTag: "Giảm Sâu Hôm Nay",
    suggestedCta: "Mua giá ưu đãi",
    suggestedTrayTitle: "Sản phẩm giảm sâu",
    promoScopeFilter: 2,
  },
  {
    key: "curated_collection",
    label: "Thực Đơn / Bộ Sưu Tập",
    shortDesc: "Tạp chí nền Kem Khoáng + mục lục món 01 · 02 · 03",
    badgePreview: "Thực đơn",
    layoutHint: "Tạp chí Nền Sáng · Mục lục",
    defaultSourceType: "collection",
    defaultThemeTone: "nori",
    suggestedTag: "Tuyển Chọn Theo Bữa",
    suggestedCta: "Khám phá bộ sưu tập",
    suggestedTrayTitle: "Nguyên liệu gợi ý",
  },
  {
    key: "brand_spotlight",
    label: "Tiêu Điểm Thương Hiệu",
    shortDesc: "Thanh đỉnh Gian hàng Chính hãng + khung trưng bày sáng",
    badgePreview: "Thương hiệu",
    layoutHint: "Nền Sáng · Brand Masthead",
    defaultSourceType: "brand",
    defaultThemeTone: "nori",
    suggestedTag: "Thương Hiệu Tiêu Điểm",
    suggestedCta: "Xem gian hàng hãng",
    suggestedTrayTitle: "Sản phẩm từ thương hiệu",
  },
  {
    key: "smart_fefo_feed",
    label: "Kệ Tươi FEFO / Bán Chạy",
    shortDesc: "Bảng điều phối Nori + dải thông số kiểm định lô FEFO",
    badgePreview: "FEFO Tươi",
    layoutHint: "Nori Tràn viền · Lô FEFO",
    defaultSourceType: "fresh_batch",
    defaultThemeTone: "nori",
    suggestedTag: "Tươi Chuẩn Lô FEFO",
    suggestedCta: "Đi chợ tươi ngay",
    suggestedTrayTitle: "Quầy chọn nhanh 30 giây",
  },
];

export function findCampaignPreset(key?: string | null): CampaignPreset {
  return (
    CAMPAIGN_PRESETS.find((p) => p.key === key) ??
    CAMPAIGN_PRESETS[CAMPAIGN_PRESETS.length - 1]
  );
}

export const DEFAULT_SHOWCASE: HeroSlideShowcase = {
  templateKey: "smart_fefo_feed",
  themeTone: "nori",
  imageMode: "auto",
  sourceType: "fresh_batch",
  promotionId: null,
  collectionId: null,
  categoryId: null,
  brandId: null,
  pinnedProductIds: [],
  quickBuyLimit: 6,
  ctaText: "Đi chợ tươi ngay",
  trayTitle: "Quầy chọn nhanh 30 giây",
};
