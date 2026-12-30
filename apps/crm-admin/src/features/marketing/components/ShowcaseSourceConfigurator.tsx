import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Lock,
  LockOpen,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { catalogApi } from "@/features/catalog";
import { cn } from "@/lib/cn";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { marketingApi, type HeroSlideShowcase } from "../api";
import { findCampaignPreset } from "./campaign-presets";

const QUICK_BUY_LIMITS = [4, 6, 8, 10, 12] as const;

export interface ShowcaseSourceConfiguratorProps {
  showcase: HeroSlideShowcase;
  actionUrl: string;
  disabled?: boolean;
  onChangeShowcase: (next: HeroSlideShowcase) => void;
  onChangeActionUrl: (nextUrl: string) => void;
}

export function ShowcaseSourceConfigurator({
  showcase,
  actionUrl,
  disabled = false,
  onChangeShowcase,
  onChangeActionUrl,
}: ShowcaseSourceConfiguratorProps) {
  const [productSearch, setProductSearch] = React.useState("");
  const [unlockActionUrl, setUnlockActionUrl] = React.useState(false);
  const preset = findCampaignPreset(showcase.templateKey);

  // Load automatic promotions (no coupon code)
  const promotionsQuery = useQuery({
    queryKey: ["marketing", "showcase-promotions"],
    queryFn: () =>
      marketingApi.listPromotions({
        page: 1,
        size: 100,
        sortBy: "promotionId",
        sortDir: "desc",
      }),
    enabled: showcase.sourceType === "promotion",
    staleTime: 60 * 1000,
  });

  const collectionsQuery = useQuery({
    queryKey: ["marketing", "showcase-collections"],
    queryFn: () => marketingApi.listCollections({ page: 1, size: 100 }),
    enabled: showcase.sourceType === "collection",
    staleTime: 5 * 60 * 1000,
  });

  const categoriesQuery = useQuery({
    queryKey: ["marketing", "showcase-categories"],
    queryFn: () =>
      catalogApi.listCategories({
        page: 1,
        size: 100,
        sortBy: "name",
        sortDir: "asc",
      }),
    enabled: showcase.sourceType === "category",
    staleTime: 5 * 60 * 1000,
  });

  const brandsQuery = useQuery({
    queryKey: ["marketing", "showcase-brands"],
    queryFn: () =>
      catalogApi.listBrands({
        page: 1,
        size: 100,
        sortBy: "name",
        sortDir: "asc",
      }),
    enabled: showcase.sourceType === "brand",
    staleTime: 5 * 60 * 1000,
  });

  const productSearchQuery = useQuery({
    queryKey: ["marketing", "showcase-product-search", productSearch],
    queryFn: () =>
      catalogApi.listProducts({
        keyword: productSearch.trim() || undefined,
        page: 1,
        size: 20,
        status: 1,
      }),
    staleTime: 30 * 1000,
  });

  const pinnedLookupQuery = useQuery({
    queryKey: [
      "marketing",
      "showcase-pinned-products",
      showcase.pinnedProductIds.join(","),
    ],
    queryFn: () =>
      catalogApi.listProducts({
        productIds: showcase.pinnedProductIds.join(","),
        page: 1,
        size: 20,
      }),
    enabled: showcase.pinnedProductIds.length > 0,
    staleTime: 60 * 1000,
  });

  const autoPromotions = React.useMemo(() => {
    const all = (promotionsQuery.data?.items ?? []).filter((p) => !p.code);
    if (preset.promoTypeFilter !== undefined) {
      const matching = all.filter((p) => p.type === preset.promoTypeFilter);
      return matching.length > 0 ? matching : all;
    }
    if (preset.promoScopeFilter !== undefined) {
      const matching = all.filter((p) => p.scope === preset.promoScopeFilter);
      return matching.length > 0 ? matching : all;
    }
    if (showcase.templateKey === "flash_happy_hour") {
      const matching = all.filter((p) => p.dailyStartTime && p.dailyEndTime);
      return matching.length > 0 ? matching : all;
    }
    return all;
  }, [
    promotionsQuery.data?.items,
    preset.promoTypeFilter,
    preset.promoScopeFilter,
    showcase.templateKey,
  ]);

  const selectedPromo = React.useMemo(
    () =>
      (promotionsQuery.data?.items ?? []).find(
        (p) => p.promotionId === showcase.promotionId,
      ),
    [promotionsQuery.data?.items, showcase.promotionId],
  );

  const promotionOptions = React.useMemo<ComboboxOption[]>(() => {
    return autoPromotions.map((p) => ({
      value: String(p.promotionId),
      label: p.name,
      description: `${p.isActive ? "Đang bật" : "Đang tắt"} · ${
        p.type === 3
          ? "Combo"
          : p.type === 2
            ? `Mua ${p.buyQuantity ?? 2}+${p.getQuantity ?? 1}`
            : p.type === 0
              ? `-${p.value}%`
              : `-${p.value.toLocaleString("vi-VN")}₫`
      }${p.dailyStartTime ? ` · ${p.dailyStartTime.slice(0, 5)}–${p.dailyEndTime?.slice(0, 5)}` : ""}`,
    }));
  }, [autoPromotions]);

  const collectionOptions = React.useMemo<ComboboxOption[]>(() => {
    return (collectionsQuery.data?.items ?? []).map((c) => ({
      value: String(c.id),
      label: c.name,
      description: `/${c.slug}`,
    }));
  }, [collectionsQuery.data?.items]);

  const categoryOptions = React.useMemo<ComboboxOption[]>(() => {
    return (categoriesQuery.data?.items ?? []).map((c) => ({
      value: String(c.categoryId),
      label: c.name,
      description: `/${c.slug}`,
    }));
  }, [categoriesQuery.data?.items]);

  const brandOptions = React.useMemo<ComboboxOption[]>(() => {
    return (brandsQuery.data?.items ?? []).map((b) => ({
      value: String(b.brandId),
      label: b.name,
      description: `/${b.slug}`,
    }));
  }, [brandsQuery.data?.items]);

  const productSearchOptions = React.useMemo<ComboboxOption[]>(() => {
    const pinnedSet = new Set(showcase.pinnedProductIds);
    return (productSearchQuery.data?.items ?? [])
      .filter((p) => !pinnedSet.has(p.productId))
      .map((p) => ({
        value: String(p.productId),
        label: p.name,
        description: `#${p.productId} · ${p.minPriceMinor.toLocaleString("vi-VN")}₫`,
      }));
  }, [productSearchQuery.data?.items, showcase.pinnedProductIds]);

  const pinnedItemsMap = React.useMemo(() => {
    const map = new Map<
      number,
      { name: string; minPriceMinor: number; productId: number }
    >();
    for (const item of pinnedLookupQuery.data?.items ?? []) {
      map.set(item.productId, item);
    }
    return map;
  }, [pinnedLookupQuery.data?.items]);

  const handlePinProduct = (rawId: string) => {
    const id = Number(rawId);
    if (!Number.isFinite(id) || id <= 0) return;
    if (showcase.pinnedProductIds.includes(id)) return;
    onChangeShowcase({
      ...showcase,
      pinnedProductIds: [...showcase.pinnedProductIds, id].slice(0, 12),
    });
  };

  const handleMovePinned = (index: number, delta: -1 | 1) => {
    const next = [...showcase.pinnedProductIds];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChangeShowcase({ ...showcase, pinnedProductIds: next });
  };

  const handleRemovePinned = (id: number) => {
    onChangeShowcase({
      ...showcase,
      pinnedProductIds: showcase.pinnedProductIds.filter((x) => x !== id),
    });
  };

  const isFefoFeed =
    showcase.sourceType === "fresh_batch" ||
    showcase.sourceType === "fefo_clearance" ||
    showcase.sourceType === "best_selling";

  return (
    <div className="space-y-4">
      {/* Source Type override / Smart Feed sub-selector */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Nguồn sản phẩm hiển thị
          </label>
          <Select
            value={showcase.sourceType}
            disabled={disabled}
            onValueChange={(nextSource) => {
              const typed = nextSource as HeroSlideShowcase["sourceType"];
              onChangeShowcase({
                ...showcase,
                sourceType: typed,
              });
              if (!unlockActionUrl) {
                if (typed === "fresh_batch") {
                  onChangeActionUrl("/catalog?feed=fresh_batch");
                } else if (typed === "fefo_clearance") {
                  onChangeActionUrl("/catalog?feed=fefo_clearance");
                } else if (typed === "best_selling") {
                  onChangeActionUrl("/catalog?feed=best_selling");
                } else if (typed === "manual" || typed === "default") {
                  onChangeActionUrl("/catalog");
                }
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="promotion">
                Chương trình Khuyến mãi / Combo
              </SelectItem>
              <SelectItem value="collection">Bộ sưu tập (Collection)</SelectItem>
              <SelectItem value="category">Danh mục (Category)</SelectItem>
              <SelectItem value="brand">Thương hiệu (Brand)</SelectItem>
              <SelectItem value="manual">Tự chọn sản phẩm thủ công</SelectItem>
              <SelectItem value="fresh_batch">
                Kệ tự động: Lô tươi mới nhập (FEFO)
              </SelectItem>
              <SelectItem value="fefo_clearance">
                Kệ tự động: Xả lô cận hạn (≤ 7 ngày)
              </SelectItem>
              <SelectItem value="best_selling">
                Kệ tự động: Bán chạy nhất
              </SelectItem>
              <SelectItem value="default">Mặc định (Hàng mới lên kệ)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Tông màu nhấn Poster
          </label>
          <Select
            value={showcase.themeTone}
            disabled={disabled}
            onValueChange={(val) =>
              onChangeShowcase({
                ...showcase,
                themeTone: val as HeroSlideShowcase["themeTone"],
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nori">Nori &amp; Citron (Tươi mới)</SelectItem>
              <SelectItem value="crimson">
                Crimson Plum (Flash Sale / Giảm sâu)
              </SelectItem>
              <SelectItem value="botanical">
                Pandan Jade (Combo / Mua X Tặng Y)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Dynamic Entity Picker */}
      {showcase.sourceType === "promotion" && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Chọn Chương trình Khuyến mãi / Combo (không mã)
          </label>
          <Combobox
            value={showcase.promotionId ? String(showcase.promotionId) : ""}
            onChange={(val) => {
              const id = Number(val) || null;
              onChangeShowcase({ ...showcase, promotionId: id });
              if (id && !unlockActionUrl) {
                onChangeActionUrl(`/catalog?promotionId=${id}`);
              }
            }}
            options={promotionOptions}
            isLoading={promotionsQuery.isLoading}
            disabled={disabled}
            placeholder="Chọn chương trình khuyến mãi..."
            searchPlaceholder="Tìm tên chương trình..."
            emptyMessage="Không có khuyến mãi tự động phù hợp."
          />
          {selectedPromo && !selectedPromo.isActive && (
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600">
              <WarningCircle className="h-3.5 w-3.5" />
              Chương trình này đang tắt — khay mua nhanh sẽ tạm ẩn ưu đãi.
            </p>
          )}
        </div>
      )}

      {showcase.sourceType === "collection" && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Chọn Bộ sưu tập (Thực đơn / Chủ đề)
          </label>
          <Combobox
            value={showcase.collectionId ? String(showcase.collectionId) : ""}
            onChange={(val) => {
              const id = Number(val) || null;
              onChangeShowcase({ ...showcase, collectionId: id });
              const found = collectionsQuery.data?.items.find((c) => c.id === id);
              if (found && !unlockActionUrl) {
                onChangeActionUrl(
                  `/catalog?collectionSlug=${encodeURIComponent(found.slug)}`,
                );
              }
            }}
            options={collectionOptions}
            isLoading={collectionsQuery.isLoading}
            disabled={disabled}
            placeholder="Chọn bộ sưu tập..."
            searchPlaceholder="Tìm bộ sưu tập..."
            emptyMessage="Chưa có bộ sưu tập."
          />
        </div>
      )}

      {showcase.sourceType === "category" && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Chọn Danh mục sản phẩm
          </label>
          <Combobox
            value={showcase.categoryId ? String(showcase.categoryId) : ""}
            onChange={(val) => {
              const id = Number(val) || null;
              onChangeShowcase({ ...showcase, categoryId: id });
              const found = categoriesQuery.data?.items.find(
                (c) => c.categoryId === id,
              );
              if (found && !unlockActionUrl) {
                onChangeActionUrl(
                  `/catalog?categorySlug=${encodeURIComponent(found.slug)}`,
                );
              }
            }}
            options={categoryOptions}
            isLoading={categoriesQuery.isLoading}
            disabled={disabled}
            placeholder="Chọn danh mục..."
            searchPlaceholder="Tìm danh mục..."
            emptyMessage="Không tìm thấy danh mục."
          />
        </div>
      )}

      {showcase.sourceType === "brand" && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Chọn Thương hiệu tiêu điểm
          </label>
          <Combobox
            value={showcase.brandId ? String(showcase.brandId) : ""}
            onChange={(val) => {
              const id = Number(val) || null;
              onChangeShowcase({ ...showcase, brandId: id });
              const found = brandsQuery.data?.items.find((b) => b.brandId === id);
              if (found && !unlockActionUrl) {
                onChangeActionUrl(
                  `/catalog?brandSlug=${encodeURIComponent(found.slug)}`,
                );
              }
            }}
            options={brandOptions}
            isLoading={brandsQuery.isLoading}
            disabled={disabled}
            placeholder="Chọn thương hiệu..."
            searchPlaceholder="Tìm thương hiệu..."
            emptyMessage="Không tìm thấy thương hiệu."
          />
        </div>
      )}

      {isFefoFeed && (
        <p className="rounded-lg bg-muted/60 px-3 py-2 text-[11px] text-foreground-muted">
          Nguồn tự động truy vấn trực tiếp từ{" "}
          <strong>Lô hàng FEFO / Đơn hàng</strong>. Bạn vẫn có thể ghim thêm món
          đinh bên dưới để ưu tiên đứng đầu khay.
        </p>
      )}

      {/* Quick Buy Limit & Tray Title */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Số lượng hiển thị ở Khay Mua Nhanh (4–12)
          </label>
          <div className="flex items-center gap-1.5">
            {QUICK_BUY_LIMITS.map((num) => (
              <button
                key={num}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChangeShowcase({ ...showcase, quickBuyLimit: num })
                }
                className={cn(
                  "h-9 flex-1 rounded-lg border text-xs font-semibold transition-colors",
                  showcase.quickBuyLimit === num
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Tiêu đề Khay bên phải
          </label>
          <Input
            value={showcase.trayTitle ?? ""}
            disabled={disabled}
            onChange={(e) =>
              onChangeShowcase({ ...showcase, trayTitle: e.target.value })
            }
            placeholder={preset.suggestedTrayTitle}
          />
        </div>
      </div>

      {/* Pinned Products */}
      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            Ghim sản phẩm ưu tiên ({showcase.pinnedProductIds.length}/12)
          </span>
          <span className="text-[11px] text-foreground-subtle">
            Luôn xếp đầu khay
          </span>
        </div>

        <Combobox
          value=""
          onChange={handlePinProduct}
          options={productSearchOptions}
          searchValue={productSearch}
          onSearchChange={setProductSearch}
          isLoading={productSearchQuery.isLoading}
          disabled={disabled || showcase.pinnedProductIds.length >= 12}
          placeholder="Tìm & ghim thêm sản phẩm..."
          searchPlaceholder="Nhập tên sản phẩm..."
          emptyMessage="Không tìm thấy sản phẩm."
        />

        {showcase.pinnedProductIds.length > 0 && (
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {showcase.pinnedProductIds.map((id, idx) => {
              const info = pinnedItemsMap.get(id);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="mr-1.5 font-mono text-[11px] text-foreground-subtle">
                      #{idx + 1}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {info?.name ?? `Sản phẩm #${id}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => handleMovePinned(idx, -1)}
                      className="rounded p-1 text-foreground-subtle hover:bg-muted disabled:opacity-30"
                      aria-label="Lên"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        disabled || idx === showcase.pinnedProductIds.length - 1
                      }
                      onClick={() => handleMovePinned(idx, 1)}
                      className="rounded p-1 text-foreground-subtle hover:bg-muted disabled:opacity-30"
                      aria-label="Xuống"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemovePinned(id)}
                      className="rounded p-1 text-danger hover:bg-danger-bg"
                      aria-label="Bỏ ghim"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CTA Text & Action URL */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-foreground-muted">
            Chữ trên nút CTA chính
          </label>
          <Input
            value={showcase.ctaText ?? ""}
            disabled={disabled}
            onChange={(e) =>
              onChangeShowcase({ ...showcase, ctaText: e.target.value })
            }
            placeholder={preset.suggestedCta}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-foreground-muted">
              Đích đến (tự đồng bộ)
            </label>
            <button
              type="button"
              onClick={() => setUnlockActionUrl((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
            >
              {unlockActionUrl ? (
                <>
                  <LockOpen className="h-3 w-3" /> Đang mở sửa tay
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" /> Sửa tay
                </>
              )}
            </button>
          </div>
          <Input
            value={actionUrl}
            disabled={disabled || !unlockActionUrl}
            onChange={(e) => onChangeActionUrl(e.target.value)}
            className="font-mono text-xs"
            placeholder="/catalog"
          />
        </div>
      </div>
    </div>
  );
}
