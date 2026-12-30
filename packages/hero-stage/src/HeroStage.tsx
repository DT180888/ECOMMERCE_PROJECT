"use client";

import * as React from "react";
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Leaf,
  Lightning,
  Minus,
  Package,
  Plus,
  QrCode,
} from "@phosphor-icons/react";
import { HappyHourCountdown } from "./HappyHourCountdown";
import {
  BogoTwinTicket,
  BrandPavilionHeader,
  CollectionMenuIndex,
  ComboEquationStrip,
  FefoTelemetryBar,
  FlashScoreboardStub,
  PriceSlashStamp,
} from "./PosterMotifs";
import {
  formatVND,
  parsePosterPriceCopy,
  resolvePosterArchitecture,
} from "./formatters";
import type {
  HeroStageLinkProps,
  HeroStageProps,
  HeroStageThemeTone,
} from "./types";

const TONE_BADGE_CLASS: Record<HeroStageThemeTone, string> = {
  nori: "sapmoi-badge sapmoi-badge--nori",
  crimson: "sapmoi-badge sapmoi-badge--crimson",
  botanical: "sapmoi-badge sapmoi-badge--botanical",
};

function defaultRenderLink({
  href,
  className,
  ariaLabel,
  children,
}: HeroStageLinkProps) {
  return (
    <a href={href} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}

function buildProductHref(slug: string, productId: number): string {
  const cleanSlug = (slug || "").trim().replace(/^-+|-+$/g, "");
  return cleanSlug
    ? `/product/${cleanSlug}-${productId}`
    : `/product/${productId}`;
}

export function HeroStage({
  slides,
  fallbackProducts = [],
  activeIndex: controlledIndex,
  onActiveIndexChange,
  autoRotate = true,
  resolveImageSrc,
  renderLink = defaultRenderLink,
  getSkuQty,
  onAddSku,
  onSetSkuQty,
  onAddCombo,
  isMutatingCart = false,
  isAddingCombo = false,
  isLoadingProducts = false,
  emptyProductsText = "Đang xếp kệ hàng tươi trong ngày...",
  posterEmptySlot,
}: HeroStageProps) {
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const isControlled = controlledIndex !== undefined;
  const rawIndex = isControlled ? controlledIndex : uncontrolledIndex;
  const safeIndex = slides.length > 0 ? rawIndex % slides.length : 0;

  const setSlideIndex = React.useCallback(
    (next: number) => {
      if (isControlled) {
        onActiveIndexChange?.(next);
      } else {
        setUncontrolledIndex(next);
        onActiveIndexChange?.(next);
      }
    },
    [isControlled, onActiveIndexChange],
  );

  React.useEffect(() => {
    if (!autoRotate || slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      const next = (safeIndex + 1) % slides.length;
      if (isControlled) {
        onActiveIndexChange?.(next);
      } else {
        setUncontrolledIndex(next);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [
    autoRotate,
    slides.length,
    isPaused,
    safeIndex,
    isControlled,
    onActiveIndexChange,
  ]);

  const activeSlide = slides[safeIndex] ?? null;
  const showcase = activeSlide?.showcase ?? null;
  const meta = activeSlide?.campaignMeta ?? null;
  const tone: HeroStageThemeTone = showcase?.themeTone ?? "nori";
  const limit = showcase?.quickBuyLimit ?? 6;

  const arch = resolvePosterArchitecture(
    showcase?.templateKey,
    showcase?.imageMode,
  );
  const isSplit = arch.effectiveFraming === "split";

  const rawQuickProducts =
    activeSlide?.quickProducts && activeSlide.quickProducts.length > 0
      ? activeSlide.quickProducts
      : fallbackProducts;

  const desktopProducts = rawQuickProducts.slice(0, limit);
  const totalMatched = Math.max(
    desktopProducts.length,
    activeSlide?.totalMatchedProducts ?? desktopProducts.length,
  );
  const desktopRemaining = Math.max(0, totalMatched - desktopProducts.length);
  const mobileVisibleCount = Math.min(4, desktopProducts.length);
  const mobileRemaining = Math.max(0, totalMatched - mobileVisibleCount);

  const actionHref =
    meta?.resolvedActionUrl || activeSlide?.actionUrl || "/catalog";

  const desktopImg =
    activeSlide?.assets?.fullscreenDesktop?.url ||
    activeSlide?.assets?.bannerDesktop?.url ||
    "";
  const mobileImg =
    activeSlide?.assets?.fullscreenMobile?.url ||
    activeSlide?.assets?.bannerMobile?.url ||
    desktopImg;

  const badgeText =
    meta?.badgeText || activeSlide?.tagText?.trim() || "Chuẩn lô FEFO";
  const ctaText = showcase?.ctaText?.trim() || "Đi chợ ngay";
  const trayTitle =
    showcase?.trayTitle?.trim() || "Quầy chọn nhanh 30 giây";

  const headlineText =
    activeSlide?.titleText?.trim() ||
    (slides.length === 0
      ? "Thực phẩm tươi chuẩn lô FEFO, giao tận bàn trong 30 phút."
      : meta?.sourceName || "Tiêu đề chiến dịch SạpMới");

  const rawDescSource =
    slides.length === 0
      ? "Mỗi đơn hàng đều tự động xuất từ lô nhập tươi nhất còn hạn dài, đóng gói lạnh tiêu chuẩn và đối soát thanh toán SePay VietQR tức thì."
      : activeSlide?.priceText;

  const parsedPriceCopy = parsePosterPriceCopy(rawDescSource);

  const isCombo = showcase?.templateKey === "combo_bundle";
  const isBogo = showcase?.templateKey === "bogo_deal";

  const comboEligibleItems = desktopProducts.filter(
    (p) => p.defaultSkuId && (p.defaultSkuAvailable ?? 0) > 0,
  );
  const comboHasOutOfStock =
    isCombo &&
    desktopProducts.length > 0 &&
    comboEligibleItems.length < desktopProducts.length;

  const bogoQtyInCart = React.useMemo(() => {
    if (!getSkuQty) return 0;
    return desktopProducts.reduce((sum, p) => {
      if (!p.defaultSkuId) return sum;
      return sum + getSkuQty(p.defaultSkuId);
    }, 0);
  }, [desktopProducts, getSkuQty]);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const trayListRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (trayListRef.current) {
      trayListRef.current.scrollTop = 0;
    }
  }, [safeIndex, activeSlide?.id]);

  const handlePrevSlide = React.useCallback(() => {
    if (slides.length <= 1) return;
    setSlideIndex(safeIndex === 0 ? slides.length - 1 : safeIndex - 1);
  }, [slides.length, safeIndex, setSlideIndex]);

  const handleNextSlide = React.useCallback(() => {
    if (slides.length <= 1) return;
    setSlideIndex((safeIndex + 1) % slides.length);
  }, [slides.length, safeIndex, setSlideIndex]);

  const handlePosterKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (slides.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrevSlide();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNextSlide();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (slides.length <= 1 || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || slides.length <= 1) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNextSlide();
      } else {
        handlePrevSlide();
      }
    }
  };

  const bogoTargetQty = (meta?.buyQuantity ?? 2) + (meta?.getQuantity ?? 1);
  const bogoProgressPct = Math.min(
    100,
    Math.round((bogoQtyInCart / Math.max(1, bogoTargetQty)) * 100),
  );

  const posterClasses = [
    "sapmoi-poster",
    `sapmoi-poster--${arch.surface}`,
    arch.isLightSurface ? "sapmoi-poster--light" : "sapmoi-poster--dark",
    isSplit ? "sapmoi-poster--split" : "sapmoi-poster--bleed",
  ].join(" ");

  return (
    <div className="sapmoi-stage-root">
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        className="sapmoi-stage-shell"
      >
        {/* Left 7 Cols: Editorial Depachika Poster */}
        <div
          className={posterClasses}
          tabIndex={slides.length > 1 ? 0 : undefined}
          onKeyDown={handlePosterKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {desktopImg ? (
            <div
              aria-hidden="true"
              className={
                isSplit
                  ? "sapmoi-poster-bg sapmoi-poster-bg--mobile-only"
                  : "sapmoi-poster-bg"
              }
            >
              <img
                src={resolveImageSrc(desktopImg)}
                alt={headlineText}
                className="sapmoi-poster-img sapmoi-poster-img--desktop"
              />
              {mobileImg && (
                <img
                  src={resolveImageSrc(mobileImg)}
                  alt={headlineText}
                  className="sapmoi-poster-img sapmoi-poster-img--mobile"
                />
              )}
              <div className="sapmoi-poster-scrim-h" />
              <div className="sapmoi-poster-scrim-v" />
            </div>
          ) : !isSplit ? (
            posterEmptySlot ?? null
          ) : null}

          <div className="sapmoi-poster-content">
            {/* Top Meta Row: Brand Pavilion Masthead OR Standard Badges */}
            <div className="sapmoi-poster-top">
              {arch.motif === "brand_pavilion" ? (
                <BrandPavilionHeader
                  brandName={activeSlide?.brandText || meta?.sourceName || ""}
                  badgeText={badgeText}
                />
              ) : (
                <div className="sapmoi-poster-badges">
                  <span className={TONE_BADGE_CLASS[tone]}>{badgeText}</span>

                  {arch.motif !== "flash_scoreboard" &&
                    meta?.dailyStartTime &&
                    meta?.dailyEndTime && (
                      <HappyHourCountdown
                        dailyStartTime={meta.dailyStartTime}
                        dailyEndTime={meta.dailyEndTime}
                        windowState={meta.windowState}
                        variant="pill"
                      />
                    )}

                  {activeSlide?.brandText?.trim() && (
                    <span className="sapmoi-brand-pill">
                      {activeSlide.brandText.trim()}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Editorial Core: H1 Leads -> 1 Signature Motif -> Copy -> CTA + Price Anchor */}
            <div
              key={activeSlide?.id ?? safeIndex}
              className="sapmoi-poster-core"
            >
              <h1 className="sapmoi-headline">{headlineText}</h1>

              {arch.motif === "flash_scoreboard" && (
                <FlashScoreboardStub meta={meta} />
              )}

              {arch.motif === "bogo_tickets" && (
                <BogoTwinTicket
                  buyQty={meta?.buyQuantity ?? 2}
                  getQty={meta?.getQuantity ?? 1}
                />
              )}

              {arch.motif === "price_slash_stamp" && (
                <PriceSlashStamp
                  parsedPrice={parsedPriceCopy}
                  meta={meta}
                />
              )}

              {arch.motif === "combo_equation" && (
                <ComboEquationStrip
                  products={desktopProducts}
                  resolveImageSrc={resolveImageSrc}
                  parsedPrice={parsedPriceCopy}
                  meta={meta}
                />
              )}

              {arch.motif === "collection_menu" && (
                <CollectionMenuIndex products={desktopProducts} />
              )}

              {arch.motif === "fefo_telemetry" && (
                <FefoTelemetryBar
                  sourceType={showcase?.sourceType}
                  totalMatched={totalMatched}
                />
              )}

              {parsedPriceCopy.kind === "copy" &&
                arch.motif !== "price_slash_stamp" && (
                  <p className="sapmoi-desc">{parsedPriceCopy.text}</p>
                )}

              <div className="sapmoi-cta-row">
                {renderLink({
                  href: actionHref,
                  className: "sapmoi-cta-btn",
                  children: (
                    <>
                      <span>{ctaText}</span>
                      <ArrowRight size={15} weight="bold" />
                    </>
                  ),
                })}

                {parsedPriceCopy.kind === "price" &&
                  arch.motif !== "price_slash_stamp" &&
                  arch.motif !== "combo_equation" && (
                    <span className="sapmoi-inline-price-tag sapmoi-tabular">
                      <span>{parsedPriceCopy.prefix || "Giá ưu đãi"}</span>
                      <strong>{parsedPriceCopy.formattedPrice}</strong>
                    </span>
                  )}
              </div>
            </div>
          </div>

          {isSplit && (
            <div className="sapmoi-studio-frame">
              {desktopImg ? (
                <>
                  <img
                    src={resolveImageSrc(desktopImg)}
                    alt={headlineText}
                    className="sapmoi-studio-img sapmoi-studio-img--desktop"
                  />
                  {mobileImg && (
                    <img
                      src={resolveImageSrc(mobileImg)}
                      alt={headlineText}
                      className="sapmoi-studio-img sapmoi-studio-img--mobile"
                    />
                  )}
                </>
              ) : (
                posterEmptySlot ?? null
              )}
            </div>
          )}

          {/* Full-Width Bottom Carousel Dock (Segmented Editorial Rail) or Empty-State Fallback */}
          {(slides.length > 1 || slides.length === 0) && (
            <div className="sapmoi-poster-footer">
              {slides.length > 1 ? (
                <div className="sapmoi-carousel-dock">
                  <div
                    className={
                      slides.length > 5
                        ? "sapmoi-slide-rail sapmoi-slide-rail--compact"
                        : "sapmoi-slide-rail"
                    }
                    role="tablist"
                    aria-label="Chọn chiến dịch nổi bật"
                  >
                    {slides.map((s, idx) => {
                      const isCurrent = idx === safeIndex;
                      const isPassed = idx < safeIndex;
                      const shortLabel =
                        s.tagText?.trim() ||
                        s.campaignMeta?.badgeText?.trim() ||
                        s.titleText?.trim() ||
                        `Slide ${idx + 1}`;
                      const fullTitle = s.titleText?.trim() || shortLabel;
                      return (
                        <button
                          key={`${s.id}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`Slide ${idx + 1}: ${fullTitle}`}
                          title={fullTitle}
                          onClick={() => setSlideIndex(idx)}
                          className={
                            isCurrent
                              ? "sapmoi-rail-item sapmoi-rail-item--active"
                              : isPassed
                                ? "sapmoi-rail-item sapmoi-rail-item--passed"
                                : "sapmoi-rail-item"
                          }
                        >
                          <span className="sapmoi-rail-track" aria-hidden="true">
                            <span
                              key={isCurrent ? `run-${safeIndex}` : undefined}
                              className={
                                isCurrent && autoRotate
                                  ? isPaused
                                    ? "sapmoi-rail-fill sapmoi-rail-fill--running sapmoi-rail-fill--paused"
                                    : "sapmoi-rail-fill sapmoi-rail-fill--running"
                                  : isCurrent
                                    ? "sapmoi-rail-fill sapmoi-rail-fill--full"
                                    : isPassed
                                      ? "sapmoi-rail-fill sapmoi-rail-fill--passed"
                                      : "sapmoi-rail-fill"
                              }
                            />
                          </span>
                          <span className="sapmoi-rail-meta">
                            <span className="sapmoi-rail-idx sapmoi-tabular">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="sapmoi-rail-label">
                              {shortLabel}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="sapmoi-dock-controls">
                    <span
                      className="sapmoi-rail-counter sapmoi-tabular"
                      aria-hidden="true"
                    >
                      {String(safeIndex + 1).padStart(2, "0")}/
                      {String(slides.length).padStart(2, "0")}
                    </span>
                    <div className="sapmoi-nav-arrows">
                      <button
                        type="button"
                        aria-label="Slide trước"
                        onClick={handlePrevSlide}
                        className="sapmoi-arrow-btn"
                      >
                        <CaretLeft size={14} weight="bold" />
                      </button>
                      <button
                        type="button"
                        aria-label="Slide kế tiếp"
                        onClick={handleNextSlide}
                        className="sapmoi-arrow-btn"
                      >
                        <CaretRight size={14} weight="bold" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="sapmoi-proofs">
                  <div className="sapmoi-proof-item">
                    <Lightning
                      size={14}
                      weight="fill"
                      className="sapmoi-proof-icon"
                    />
                    <span>Giao nội thành 30–60p</span>
                  </div>
                  <div className="sapmoi-proof-item">
                    <Leaf
                      size={14}
                      weight="fill"
                      className="sapmoi-proof-icon"
                    />
                    <span>Xuất kho chuẩn FEFO</span>
                  </div>
                  <div className="sapmoi-proof-item">
                    <QrCode
                      size={14}
                      weight="bold"
                      className="sapmoi-proof-icon"
                    />
                    <span>SePay VietQR 24/7</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Synchronized Quick-Buy Counter */}
        <div className="sapmoi-tray">
          <div className="sapmoi-tray-header">
            <h2 className="sapmoi-tray-title">{trayTitle}</h2>
            <span className="sapmoi-tray-count sapmoi-tabular">
              <span className="sapmoi-see-more--mobile">
                {mobileVisibleCount}/{totalMatched} món
              </span>
              <span className="sapmoi-see-more--desktop">
                {desktopProducts.length}/{totalMatched} món
              </span>
            </span>
          </div>

          {isLoadingProducts ? (
            <p className="sapmoi-tray-empty">Đang tải sản phẩm khớp nguồn...</p>
          ) : desktopProducts.length === 0 ? (
            <p className="sapmoi-tray-empty">{emptyProductsText}</p>
          ) : (
            <div className="sapmoi-tray-scroll-wrap">
              <div
                key={activeSlide?.id ?? safeIndex}
                ref={trayListRef}
                className="sapmoi-tray-list"
              >
                {desktopProducts.map((item, idx) => {
                  const href = buildProductHref(item.slug, item.productId);
                  const hasDiscount =
                    item.effectivePriceMinor != null &&
                    item.effectivePriceMinor < item.minPriceMinor;
                  const effectivePrice = hasDiscount
                    ? item.effectivePriceMinor!
                    : item.minPriceMinor;
                  const available = item.defaultSkuAvailable ?? 0;
                  const qty =
                    item.defaultSkuId && getSkuQty
                      ? getSkuQty(item.defaultSkuId)
                      : 0;

                  return (
                    <div
                      key={item.productId}
                      className={
                        idx >= 4
                          ? "sapmoi-tray-row sapmoi-tray-row--desktop-only"
                          : "sapmoi-tray-row"
                      }
                    >
                      {renderLink({
                        href,
                        className: "sapmoi-row-link",
                        children: (
                          <>
                            {item.thumbnailUrl ? (
                              <img
                                src={resolveImageSrc(item.thumbnailUrl)}
                                alt={item.name}
                                width={56}
                                height={56}
                                className="sapmoi-row-img"
                              />
                            ) : (
                              <span className="sapmoi-row-img-fallback">
                                <Package size={18} />
                              </span>
                            )}
                            <div className="sapmoi-row-meta">
                              <p className="sapmoi-row-name">{item.name}</p>
                              <div className="sapmoi-row-prices">
                                <span className="sapmoi-price-now sapmoi-tabular">
                                  {formatVND(effectivePrice)}
                                </span>
                                {hasDiscount && (
                                  <span className="sapmoi-price-old sapmoi-tabular">
                                    {formatVND(item.minPriceMinor)}
                                  </span>
                                )}
                                {item.autoBadgeText && (
                                  <span className="sapmoi-row-badge">
                                    {item.autoBadgeText}
                                  </span>
                                )}
                              </div>
                            </div>
                          </>
                        ),
                      })}

                      {item.skuCount > 1 || !item.defaultSkuId ? (
                        renderLink({
                          href,
                          className: "sapmoi-variant-pill",
                          ariaLabel: `Chọn phân loại cho ${item.name}`,
                          children: <span>Chọn loại</span>,
                        })
                      ) : available <= 0 ? (
                        <span className="sapmoi-out-pill">Tạm hết</span>
                      ) : qty > 0 && onSetSkuQty ? (
                        <div className="sapmoi-stepper">
                          <button
                            type="button"
                            disabled={isMutatingCart}
                            aria-label="Giảm số lượng"
                            onClick={() =>
                              void onSetSkuQty(item.defaultSkuId!, qty - 1)
                            }
                            className="sapmoi-stepper-btn"
                          >
                            <Minus size={13} weight="bold" />
                          </button>
                          <span className="sapmoi-stepper-qty sapmoi-tabular">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={isMutatingCart || qty >= available}
                            aria-label="Tăng số lượng"
                            onClick={() =>
                              void onSetSkuQty(item.defaultSkuId!, qty + 1)
                            }
                            className="sapmoi-stepper-btn"
                          >
                            <Plus size={13} weight="bold" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isMutatingCart}
                          aria-label={`Thêm ${item.name} vào giỏ`}
                          onClick={() => void onAddSku?.(item, effectivePrice)}
                          className="sapmoi-circle-btn sapmoi-circle-btn--primary"
                        >
                          <Plus size={15} weight="bold" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {desktopProducts.length > 4 && (
                <div aria-hidden="true" className="sapmoi-tray-fade" />
              )}
            </div>
          )}

          {/* Adaptive Docked Footer */}
          <div className="sapmoi-tray-footer">
            {isCombo && desktopProducts.length > 0 && (
              <button
                type="button"
                disabled={
                  comboHasOutOfStock ||
                  isAddingCombo ||
                  comboEligibleItems.length === 0
                }
                onClick={() => void onAddCombo?.(comboEligibleItems)}
                className="sapmoi-combo-btn"
              >
                <Package size={16} weight="bold" />
                {isAddingCombo
                  ? "Đang thêm vào giỏ..."
                  : comboHasOutOfStock
                    ? "Tạm hết 1 món trong Combo"
                    : `Thêm trọn Combo (${comboEligibleItems.length} món)`}
              </button>
            )}

            {isBogo && (
              <div className="sapmoi-bogo-bar">
                <div className="sapmoi-bogo-row">
                  {bogoQtyInCart >= bogoTargetQty ? (
                    <span className="sapmoi-bogo-done">
                      <CheckCircle size={15} weight="fill" />
                      Đã đủ {bogoQtyInCart}/{bogoTargetQty} món để hưởng tặng!
                    </span>
                  ) : (
                    <span>
                      Đã chọn{" "}
                      <strong
                        className="sapmoi-tabular"
                        style={{ color: "var(--sm-accent)" }}
                      >
                        {bogoQtyInCart}/{bogoTargetQty}
                      </strong>{" "}
                      món · Thêm{" "}
                      <strong
                        className="sapmoi-tabular"
                        style={{ color: "var(--sm-shell-fg)" }}
                      >
                        {bogoTargetQty - bogoQtyInCart}
                      </strong>{" "}
                      món để nhận quà
                    </span>
                  )}
                </div>
                <div className="sapmoi-bogo-track" aria-hidden="true">
                  <div
                    className="sapmoi-bogo-fill"
                    style={{ width: `${bogoProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            {renderLink({
              href: actionHref,
              className: "sapmoi-see-more",
              children: (
                <>
                  <span className="sapmoi-see-more--mobile">
                    {mobileRemaining > 0
                      ? `Xem thêm ${mobileRemaining} sản phẩm trong chương trình`
                      : "Xem toàn bộ chương trình"}
                  </span>
                  <span className="sapmoi-see-more--desktop">
                    {desktopRemaining > 0
                      ? `Xem thêm ${desktopRemaining} sản phẩm trong chương trình`
                      : "Xem toàn bộ chương trình"}
                  </span>
                  <ArrowRight size={14} weight="bold" />
                </>
              ),
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
