"use client";

import * as React from "react";
import { Package, Plus, SealCheck } from "@phosphor-icons/react";
import { HappyHourCountdown } from "./HappyHourCountdown";
import { formatVND, type ParsedPosterPriceCopy } from "./formatters";
import type {
  HeroStageCampaignMeta,
  HeroStageProductItem,
  HeroStageSourceType,
} from "./types";

export function ComboEquationStrip({
  products,
  resolveImageSrc,
  parsedPrice,
  meta,
}: {
  products: HeroStageProductItem[];
  resolveImageSrc: (url?: string | null) => string;
  parsedPrice: ParsedPosterPriceCopy;
  meta: HeroStageCampaignMeta | null;
}) {
  const sample = products.slice(0, 3);
  if (sample.length === 0) return null;

  const summaryLabel =
    parsedPrice.kind === "price"
      ? parsedPrice.prefix
        ? `${parsedPrice.prefix} ${parsedPrice.formattedPrice}`
        : `Trọn bộ ${parsedPrice.formattedPrice}`
      : meta?.promoValue && meta.promoValue > 0
        ? `Tiết kiệm ${formatVND(meta.promoValue)}`
        : `Trọn bộ ${products.length} món`;

  return (
    <div className="sapmoi-combo-strip">
      <div className="sapmoi-combo-thumbs">
        {sample.map((item, idx) => (
          <React.Fragment key={item.productId}>
            {idx > 0 && (
              <span className="sapmoi-combo-plus" aria-hidden="true">
                <Plus size={11} weight="bold" />
              </span>
            )}
            <span className="sapmoi-combo-thumb" title={item.name}>
              {item.thumbnailUrl ? (
                <img
                  src={resolveImageSrc(item.thumbnailUrl)}
                  alt={item.name}
                  width={42}
                  height={42}
                />
              ) : (
                <Package size={16} />
              )}
            </span>
          </React.Fragment>
        ))}
        {products.length > 3 && (
          <span className="sapmoi-combo-more sapmoi-tabular">
            +{products.length - 3}
          </span>
        )}
      </div>
      <span className="sapmoi-combo-pill sapmoi-tabular">{summaryLabel}</span>
    </div>
  );
}

export function FlashScoreboardStub({
  meta,
}: {
  meta: HeroStageCampaignMeta | null;
}) {
  const start = meta?.dailyStartTime || "11:00";
  const end = meta?.dailyEndTime || "13:30";
  const state = meta?.windowState ?? "active";

  return (
    <HappyHourCountdown
      dailyStartTime={start}
      dailyEndTime={end}
      windowState={state}
      variant="scoreboard"
    />
  );
}

export function BogoTwinTicket({
  buyQty,
  getQty,
}: {
  buyQty: number;
  getQty: number;
}) {
  return (
    <div className="sapmoi-bogo-ticket">
      <div className="sapmoi-bogo-stub sapmoi-bogo-stub--buy">
        <span className="sapmoi-bogo-kicker">ĐIỀU KIỆN</span>
        <strong className="sapmoi-bogo-val sapmoi-tabular">MUA {buyQty}</strong>
      </div>
      <div className="sapmoi-bogo-stub sapmoi-bogo-stub--get">
        <span className="sapmoi-bogo-kicker">QUÀ TẶNG KỆ</span>
        <strong className="sapmoi-bogo-val sapmoi-tabular">
          TẶNG {getQty} MIỄN PHÍ
        </strong>
      </div>
    </div>
  );
}

export function PriceSlashStamp({
  parsedPrice,
  meta,
}: {
  parsedPrice: ParsedPosterPriceCopy;
  meta: HeroStageCampaignMeta | null;
}) {
  if (parsedPrice.kind === "empty") {
    if (!meta?.promoValue || meta.promoValue <= 0) return null;
    const valText =
      meta.promoType === 0
        ? `-${meta.promoValue}%`
        : `-${formatVND(meta.promoValue)}`;
    return (
      <div className="sapmoi-price-stamp">
        <span className="sapmoi-price-stamp-label">GIẢM TRỰC TIẾP</span>
        <strong className="sapmoi-price-stamp-val sapmoi-tabular">
          {valText}
        </strong>
      </div>
    );
  }

  const mainVal =
    parsedPrice.kind === "price"
      ? parsedPrice.formattedPrice
      : parsedPrice.text;
  const subLabel =
    parsedPrice.kind === "price"
      ? (parsedPrice.prefix || "GIÁ ƯU ĐÃI TRỰC TIẾP").toUpperCase()
      : "ƯU ĐÃI TRÊN KỆ";

  return (
    <div className="sapmoi-price-stamp">
      <span className="sapmoi-price-stamp-label">{subLabel}</span>
      <strong className="sapmoi-price-stamp-val sapmoi-tabular">
        {mainVal}
      </strong>
    </div>
  );
}

export function CollectionMenuIndex({
  products,
}: {
  products: HeroStageProductItem[];
}) {
  const topThree = products.slice(0, 3);
  if (topThree.length === 0) return null;

  return (
    <div className="sapmoi-menu-index">
      {topThree.map((item, idx) => (
        <div key={item.productId} className="sapmoi-menu-index-row">
          <span className="sapmoi-menu-index-num sapmoi-tabular">
            {String(idx + 1).padStart(2, "0")}
          </span>
          <span className="sapmoi-menu-index-name">{item.name}</span>
        </div>
      ))}
    </div>
  );
}

export function BrandPavilionHeader({
  brandName,
  badgeText,
}: {
  brandName: string;
  badgeText: string;
}) {
  const cleanBrand = brandName.trim() || "SạpMới Partner";
  const initial = cleanBrand.charAt(0).toUpperCase();

  return (
    <div className="sapmoi-brand-masthead">
      <div className="sapmoi-brand-identity">
        <span className="sapmoi-brand-monogram" aria-hidden="true">
          {initial}
        </span>
        <div className="sapmoi-brand-titles">
          <strong className="sapmoi-brand-title">{cleanBrand}</strong>
          <span className="sapmoi-brand-verified">
            <SealCheck size={13} weight="fill" />
            Gian hàng chính hãng
          </span>
        </div>
      </div>
      <span className="sapmoi-brand-tag">{badgeText}</span>
    </div>
  );
}

export function FefoTelemetryBar({
  sourceType,
  totalMatched,
}: {
  sourceType?: HeroStageSourceType | null;
  totalMatched: number;
}) {
  const feedName =
    sourceType === "fefo_clearance"
      ? "XẢ KỆ CẬN HẠN ≤ 7 NGÀY"
      : sourceType === "best_selling"
        ? "TOP ĐẶT HÀNG NHIỀU"
        : "LÔ TƯƠI MỚI NHẬP KHO";

  return (
    <div className="sapmoi-telemetry">
      <div className="sapmoi-telemetry-cell">
        <span className="sapmoi-telemetry-key">CHẾ ĐỘ KỆ</span>
        <strong className="sapmoi-telemetry-val">{feedName}</strong>
      </div>
      <div className="sapmoi-telemetry-cell">
        <span className="sapmoi-telemetry-key">SẴN KHO</span>
        <strong className="sapmoi-telemetry-val sapmoi-tabular">
          {totalMatched} MẶT HÀNG
        </strong>
      </div>
      <div className="sapmoi-telemetry-cell">
        <span className="sapmoi-telemetry-key">QUY TẮC XUẤT</span>
        <strong className="sapmoi-telemetry-val">CHUẨN LÔ FEFO</strong>
      </div>
    </div>
  );
}
