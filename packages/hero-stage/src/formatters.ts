import type { HeroStageImageMode } from "./types";

export function formatVND(minor: number): string {
  return `${Math.round(minor).toLocaleString("vi-VN")}₫`;
}

export type ParsedPosterPriceCopy =
  | { kind: "empty" }
  | {
      kind: "price";
      prefix?: string;
      formattedPrice: string;
      numericValue: number;
    }
  | { kind: "copy"; text: string };

/**
 * Tự động nhận diện chuỗi giá thuần số ("45000", "45.000₫") hoặc câu chốt giá
 * tự nhiên tiếng Việt ("Chỉ 45.000₫", "Từ 17.600₫", "Giá chỉ 29.000đ")
 * để format và làm nổi bật con số tiền tệ chuẩn "45.000₫".
 */
export function parsePosterPriceCopy(
  raw?: string | null,
): ParsedPosterPriceCopy {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return { kind: "empty" };

  const priceMatch = trimmed.match(
    /^(?:(chỉ\s*từ|giá\s*chỉ|từ|chỉ|giá|trọn\s*bộ)\s+)?(\d{1,3}(?:[.,\s]\d{3})+|\d{4,12})\s*(?:đ|₫|vnd|vnđ)?$/i,
  );
  if (priceMatch) {
    const rawPrefix = priceMatch[1]?.trim();
    const digitsOnly = priceMatch[2].replace(/[.,\s]/g, "");
    const num = Number(digitsOnly);
    if (Number.isFinite(num) && num > 0) {
      return {
        kind: "price",
        prefix: rawPrefix
          ? rawPrefix.charAt(0).toUpperCase() + rawPrefix.slice(1).toLowerCase()
          : undefined,
        formattedPrice: formatVND(num),
        numericValue: num,
      };
    }
  }

  return { kind: "copy", text: trimmed };
}

export type PosterSurfaceKind = "nori" | "botanical" | "porcelain" | "mineral";

export type PosterMotifKind =
  | "combo_equation"
  | "flash_scoreboard"
  | "bogo_tickets"
  | "category_editorial"
  | "price_slash_stamp"
  | "collection_menu"
  | "brand_pavilion"
  | "fefo_telemetry";

export interface PosterArchitecture {
  surface: PosterSurfaceKind;
  isLightSurface: boolean;
  effectiveFraming: "split" | "bleed";
  defaultFraming: "split" | "bleed";
  motif: PosterMotifKind;
}

export function resolvePosterArchitecture(
  templateKey?: string | null,
  imageMode?: HeroStageImageMode | string | null,
): PosterArchitecture {
  const key = (templateKey ?? "smart_fefo_feed").trim().toLowerCase();

  let surface: PosterSurfaceKind = "nori";
  let defaultFraming: "split" | "bleed" = "bleed";
  let motif: PosterMotifKind = "fefo_telemetry";

  switch (key) {
    case "combo_bundle":
      surface = "botanical";
      defaultFraming = "split";
      motif = "combo_equation";
      break;
    case "flash_happy_hour":
      surface = "nori";
      defaultFraming = "bleed";
      motif = "flash_scoreboard";
      break;
    case "bogo_deal":
      surface = "botanical";
      defaultFraming = "split";
      motif = "bogo_tickets";
      break;
    case "category_sale":
      surface = "porcelain";
      defaultFraming = "split";
      motif = "category_editorial";
      break;
    case "product_sale":
      surface = "nori";
      defaultFraming = "split";
      motif = "price_slash_stamp";
      break;
    case "curated_collection":
      surface = "mineral";
      defaultFraming = "split";
      motif = "collection_menu";
      break;
    case "brand_spotlight":
      surface = "porcelain";
      defaultFraming = "split";
      motif = "brand_pavilion";
      break;
    case "smart_fefo_feed":
    default:
      surface = "nori";
      defaultFraming = "bleed";
      motif = "fefo_telemetry";
      break;
  }

  const effectiveFraming: "split" | "bleed" =
    imageMode === "split" || imageMode === "bleed"
      ? imageMode
      : defaultFraming;

  const isLightSurface = surface === "porcelain" || surface === "mineral";

  return {
    surface,
    isLightSurface,
    effectiveFraming,
    defaultFraming,
    motif,
  };
}
