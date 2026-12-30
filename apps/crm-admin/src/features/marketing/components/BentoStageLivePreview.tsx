import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Desktop,
  DeviceMobile,
  Image as ImageIcon,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import {
  HeroStage,
  type HeroStageProductItem,
  type HeroStageSlide,
} from "@my-project/hero-stage";
import "@my-project/hero-stage/styles.css";
import { cn } from "@/lib/cn";
import { resolveAssetUrl } from "@/lib/format";
import { toast } from "@/lib/toast";
import {
  marketingApi,
  type HeroSlideDto,
  type HeroSlideShowcase,
} from "../api";
import { findCampaignPreset } from "./campaign-presets";

const STOREFRONT_DESKTOP_WIDTH = 1288;
const STOREFRONT_DESKTOP_HEIGHT = 500;

export interface BentoStageLivePreviewProps {
  editingSlideId?: number | null;
  otherActiveSlides?: HeroSlideDto[];
  titleText: string;
  brandText: string;
  tagText: string;
  priceText: string;
  actionUrl: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  showcase: HeroSlideShowcase;
  canEdit: boolean;
  uploadingMode: "desktop" | "mobile" | null;
  onChangeImageMode?: (mode: "auto" | "split" | "bleed") => void;
  onUploadFile: (mode: "desktop" | "mobile", file: File) => void;
  onClearImage: (mode: "desktop" | "mobile") => void;
}

export function BentoStageLivePreview({
  editingSlideId,
  otherActiveSlides = [],
  titleText,
  brandText,
  tagText,
  priceText,
  actionUrl,
  desktopImageUrl,
  mobileImageUrl,
  showcase,
  canEdit,
  uploadingMode,
  onChangeImageMode,
  onUploadFile,
  onClearImage,
}: BentoStageLivePreviewProps) {
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">(
    "desktop",
  );
  const [simCart, setSimCart] = React.useState<Record<number, number>>({});
  const [activeSlideIdx, setActiveSlideIdx] = React.useState<number>(0);

  const stageOuterRef = React.useRef<HTMLDivElement | null>(null);
  const [availableWidth, setAvailableWidth] = React.useState<number>(
    STOREFRONT_DESKTOP_WIDTH,
  );

  const desktopInputRef = React.useRef<HTMLInputElement | null>(null);
  const mobileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const el = stageOuterRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      if (el.clientWidth > 0) {
        setAvailableWidth(el.clientWidth);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewport]);

  const preset = findCampaignPreset(showcase.templateKey);

  const previewQuery = useQuery({
    queryKey: [
      "marketing",
      "hero-showcase-preview",
      showcase.templateKey,
      showcase.sourceType,
      showcase.promotionId ?? 0,
      showcase.collectionId ?? 0,
      showcase.categoryId ?? 0,
      showcase.brandId ?? 0,
      showcase.quickBuyLimit,
      showcase.pinnedProductIds.join(","),
      actionUrl,
    ],
    queryFn: () =>
      marketingApi.previewHeroShowcase({
        showcase,
        actionUrl,
      }),
    staleTime: 10 * 1000,
  });

  const hasOwnDesktop = Boolean(desktopImageUrl.trim());
  const hasOwnMobile = Boolean(mobileImageUrl.trim());
  const isMobileFallback =
    viewport === "mobile" && !hasOwnMobile && hasOwnDesktop;

  const editingSlideObj: HeroStageSlide = React.useMemo(
    () => ({
      id: editingSlideId ?? -1,
      brandText,
      titleText: titleText.trim(),
      tagText: tagText.trim() || preset.suggestedTag,
      priceText: priceText.trim() || null,
      actionUrl: actionUrl || "/catalog",
      assets: {
        fullscreenDesktop: hasOwnDesktop
          ? { type: "image", url: desktopImageUrl.trim() }
          : null,
        fullscreenMobile: hasOwnMobile
          ? { type: "image", url: mobileImageUrl.trim() }
          : hasOwnDesktop
            ? { type: "image", url: desktopImageUrl.trim() }
            : null,
      },
      showcase,
      campaignMeta: previewQuery.data?.campaignMeta ?? null,
      quickProducts: previewQuery.data?.quickProducts ?? [],
      totalMatchedProducts: previewQuery.data?.totalMatchedProducts ?? 0,
    }),
    [
      editingSlideId,
      brandText,
      titleText,
      tagText,
      preset.suggestedTag,
      priceText,
      actionUrl,
      hasOwnDesktop,
      desktopImageUrl,
      hasOwnMobile,
      mobileImageUrl,
      showcase,
      previewQuery.data,
    ],
  );

  // Merge active sibling slides so multi-slide pills mirror Storefront 1:1
  const combinedSlides: HeroStageSlide[] = React.useMemo(() => {
    const siblings = otherActiveSlides
      .filter((s) => s.id !== editingSlideId && s.isActive)
      .map<HeroStageSlide>((s) => ({
        id: s.id,
        brandText: s.brandText,
        titleText: s.titleText,
        tagText: s.tagText,
        priceText: s.priceText,
        actionUrl: s.actionUrl,
        sortOrder: s.sortOrder,
        isActive: s.isActive,
        assets: s.assets,
        showcase: s.showcase,
      }));

    if (siblings.length === 0) return [editingSlideObj];
    return [editingSlideObj, ...siblings];
  }, [otherActiveSlides, editingSlideId, editingSlideObj]);

  const triggerUpload = () => {
    if (viewport === "mobile") {
      mobileInputRef.current?.click();
    } else {
      desktopInputRef.current?.click();
    }
  };

  const scale =
    viewport === "desktop"
      ? Math.min(1, availableWidth / STOREFRONT_DESKTOP_WIDTH)
      : 1;

  const activeImg =
    viewport === "mobile"
      ? mobileImageUrl.trim() || desktopImageUrl.trim()
      : desktopImageUrl.trim();

  const handleSimAddSku = (item: HeroStageProductItem) => {
    if (!item.defaultSkuId) return;
    const skuId = item.defaultSkuId;
    setSimCart((prev) => {
      const nextQty = (prev[skuId] ?? 0) + 1;
      return { ...prev, [skuId]: nextQty };
    });
  };

  const handleSimSetQty = (skuId: number, nextQty: number) => {
    setSimCart((prev) => {
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[skuId];
        return copy;
      }
      return { ...prev, [skuId]: nextQty };
    });
  };

  const handleSimAddCombo = (items: HeroStageProductItem[]) => {
    setSimCart((prev) => {
      const next = { ...prev };
      for (const item of items) {
        if (!item.defaultSkuId) continue;
        next[item.defaultSkuId] = (next[item.defaultSkuId] ?? 0) + 1;
      }
      return next;
    });
    toast.success(`(Preview) Đã thử thêm trọn bộ ${items.length} món.`);
  };

  return (
    <div className="space-y-3">
      {/* Hidden file inputs */}
      <input
        ref={desktopInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={!canEdit || uploadingMode !== null}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadFile("desktop", f);
          e.target.value = "";
        }}
      />
      <input
        ref={mobileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={!canEdit || uploadingMode !== null}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadFile("mobile", f);
          e.target.value = "";
        }}
      />

      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                viewport === "desktop"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-foreground-subtle hover:text-foreground",
              )}
            >
              <Desktop className="h-3.5 w-3.5" />
              Desktop (1288×500)
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                viewport === "mobile"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-foreground-subtle hover:text-foreground",
              )}
            >
              <DeviceMobile className="h-3.5 w-3.5" />
              Mobile (390px)
            </button>
          </div>

          <span className="font-mono text-[11px] text-foreground-subtle">
            {viewport === "desktop"
              ? `Tỷ lệ thật ${Math.round(scale * 100)}%`
              : "Khung 390px (lòng 358px)"}
          </span>

          {onChangeImageMode && (
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5">
              {(
                [
                  { key: "auto", label: "Theo mẫu" },
                  { key: "split", label: "Khung Studio" },
                  { key: "bleed", label: "Tràn viền" },
                ] as const
              ).map((opt) => {
                const current = showcase.imageMode ?? "auto";
                const active = current === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onChangeImageMode(opt.key)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-foreground-subtle hover:text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-foreground-subtle">
          {isMobileFallback && <span>Đang dùng ảnh Desktop cho Mobile</span>}
          {canEdit && (
            <button
              type="button"
              onClick={triggerUpload}
              disabled={uploadingMode !== null}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
            >
              <UploadSimple className="h-3.5 w-3.5" />
              {uploadingMode === viewport
                ? "Đang tải..."
                : activeImg
                  ? `Đổi ảnh ${viewport === "desktop" ? "Desktop" : "Mobile"}`
                  : `Tải ảnh ${viewport === "desktop" ? "Desktop" : "Mobile"}`}
            </button>
          )}
          {canEdit &&
            ((viewport === "desktop" && hasOwnDesktop) ||
              (viewport === "mobile" && hasOwnMobile)) && (
              <button
                type="button"
                onClick={() => onClearImage(viewport)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-foreground-subtle hover:text-danger"
                aria-label="Xóa ảnh"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
        </div>
      </div>

      {/* Exact-Scale WYSIWYG Viewport Frame */}
      <div
        ref={stageOuterRef}
        className={cn(
          "w-full overflow-hidden",
          viewport === "mobile" &&
            "mx-auto max-w-[390px] rounded-2xl border border-border bg-[#F6F7F4] p-4",
        )}
      >
        {viewport === "desktop" ? (
          <div
            style={{
              width: "100%",
              height: `${Math.round(STOREFRONT_DESKTOP_HEIGHT * scale)}px`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${STOREFRONT_DESKTOP_WIDTH}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              <HeroStage
                slides={combinedSlides}
                activeIndex={activeSlideIdx}
                onActiveIndexChange={setActiveSlideIdx}
                autoRotate={false}
                resolveImageSrc={resolveAssetUrl}
                renderLink={({ className, ariaLabel, children }) => (
                  <span
                    className={className}
                    aria-label={ariaLabel}
                    role="link"
                  >
                    {children}
                  </span>
                )}
                getSkuQty={(skuId) => simCart[skuId] ?? 0}
                onAddSku={handleSimAddSku}
                onSetSkuQty={handleSimSetQty}
                onAddCombo={handleSimAddCombo}
                isLoadingProducts={previewQuery.isLoading}
                emptyProductsText="Chưa có sản phẩm khớp nguồn này — hãy chọn nguồn hoặc ghim món."
                posterEmptySlot={
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={triggerUpload}
                    className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 bg-[#142B22] text-[#B5C7BE] transition-colors hover:text-[#D9F99D]"
                  >
                    <ImageIcon className="h-9 w-9" />
                    <span className="text-xs font-medium">
                      Nhấn để tải ảnh Desktop (16:9)
                    </span>
                  </button>
                }
              />
            </div>
          </div>
        ) : (
          <HeroStage
            slides={combinedSlides}
            activeIndex={activeSlideIdx}
            onActiveIndexChange={setActiveSlideIdx}
            autoRotate={false}
            resolveImageSrc={resolveAssetUrl}
            renderLink={({ className, ariaLabel, children }) => (
              <span className={className} aria-label={ariaLabel} role="link">
                {children}
              </span>
            )}
            getSkuQty={(skuId) => simCart[skuId] ?? 0}
            onAddSku={handleSimAddSku}
            onSetSkuQty={handleSimSetQty}
            onAddCombo={handleSimAddCombo}
            isLoadingProducts={previewQuery.isLoading}
            emptyProductsText="Chưa có sản phẩm khớp nguồn này — hãy chọn nguồn hoặc ghim món."
            posterEmptySlot={
              <button
                type="button"
                disabled={!canEdit}
                onClick={triggerUpload}
                className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 bg-[#142B22] text-[#B5C7BE] transition-colors hover:text-[#D9F99D]"
              >
                <ImageIcon className="h-9 w-9" />
                <span className="text-xs font-medium">
                  Nhấn để tải ảnh Mobile (4:5)
                </span>
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
