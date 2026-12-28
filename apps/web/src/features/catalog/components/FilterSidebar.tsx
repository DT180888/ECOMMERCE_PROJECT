"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  buildCatalogSearchParams,
  parseAttrsParam,
  serializeAttrsParam,
} from "../filter-params";
import type {
  BrandDto,
  CatalogQueryParams,
  CategoryTreeNode,
  FilterAttributeDto,
} from "../types";

export interface FilterSidebarProps {
  params: CatalogQueryParams;
  categoryTree: CategoryTreeNode[];
  brands: BrandDto[];
  attributes: FilterAttributeDto[];
  onApplied?: () => void;
}

export function FilterSidebar({
  params,
  categoryTree,
  brands,
  attributes,
  onApplied,
}: FilterSidebarProps) {
  const router = useRouter();
  const [minPriceInput, setMinPriceInput] = React.useState(
    params.minPrice !== undefined ? String(params.minPrice) : "",
  );
  const [maxPriceInput, setMaxPriceInput] = React.useState(
    params.maxPrice !== undefined ? String(params.maxPrice) : "",
  );

  React.useEffect(() => {
    setMinPriceInput(
      params.minPrice !== undefined ? String(params.minPrice) : "",
    );
    setMaxPriceInput(
      params.maxPrice !== undefined ? String(params.maxPrice) : "",
    );
  }, [params.minPrice, params.maxPrice]);

  const navigateWithPatch = (patch: Partial<CatalogQueryParams>) => {
    const merged: CatalogQueryParams = { ...params, ...patch, page: 1 };
    const qs = buildCatalogSearchParams(merged).toString();
    router.push(qs ? `/catalog?${qs}` : "/catalog");
    onApplied?.();
  };

  const attrsMap = React.useMemo(
    () => parseAttrsParam(params.attrs),
    [params.attrs],
  );

  const toggleAttrValue = (slug: string, value: string) => {
    const current = attrsMap[slug] ?? [];
    const exists = current.includes(value);
    const nextList = exists
      ? current.filter((v) => v !== value)
      : [...current, value];
    const nextMap = { ...attrsMap, [slug]: nextList };
    navigateWithPatch({ attrs: serializeAttrsParam(nextMap) });
  };

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    const min = minPriceInput.trim() ? Number(minPriceInput) : undefined;
    const max = maxPriceInput.trim() ? Number(maxPriceInput) : undefined;
    navigateWithPatch({
      minPrice: min !== undefined && !Number.isNaN(min) ? min : undefined,
      maxPrice: max !== undefined && !Number.isNaN(max) ? max : undefined,
    });
  };

  return (
    <div className="space-y-7 text-sm">
      {/* Deal Filter Switch */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-fg">Trạng thái ưu đãi</h3>
        <button
          type="button"
          onClick={() =>
            navigateWithPatch({
              hasPromotion: params.hasPromotion ? undefined : true,
            })
          }
          className={cn(
            "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors",
            params.hasPromotion
              ? "bg-shell text-shell-fg"
              : "bg-surface-subtle text-fg hover:bg-surface-hover",
          )}
        >
          <span>Chỉ hiện món đang giảm giá</span>
          {params.hasPromotion && (
            <Check size={14} weight="bold" className="text-accent" />
          )}
        </button>
      </div>

      {/* Category Tree */}
      {categoryTree.length > 0 && (
        <div className="space-y-2.5 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-fg">Gian hàng</h3>
            {params.categorySlug && (
              <button
                type="button"
                onClick={() => navigateWithPatch({ categorySlug: undefined })}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Tất cả
              </button>
            )}
          </div>

          <ul className="space-y-1">
            {categoryTree.map((cat) => {
              const active = params.categorySlug === cat.slug;
              return (
                <li key={cat.categoryId} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      navigateWithPatch({
                        categorySlug: active ? undefined : cat.slug,
                      })
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors",
                      active
                        ? "bg-primary-soft font-bold text-primary"
                        : "text-fg hover:bg-surface-subtle",
                    )}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="tabular-nums text-[11px] text-fg-subtle">
                      {cat.productCount}
                    </span>
                  </button>

                  {cat.children?.length > 0 && (
                    <ul className="space-y-0.5 pl-4">
                      {cat.children.map((child) => {
                        const childActive = params.categorySlug === child.slug;
                        return (
                          <li key={child.categoryId}>
                            <button
                              type="button"
                              onClick={() =>
                                navigateWithPatch({
                                  categorySlug: childActive
                                    ? undefined
                                    : child.slug,
                                })
                              }
                              className={cn(
                                "flex w-full items-center justify-between rounded-lg px-2.5 py-1 text-left text-xs transition-colors",
                                childActive
                                  ? "bg-primary-soft font-bold text-primary"
                                  : "text-fg-muted hover:bg-surface-subtle hover:text-fg",
                              )}
                            >
                              <span className="truncate">{child.name}</span>
                              <span className="tabular-nums text-[11px] text-fg-subtle">
                                {child.productCount}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Brands */}
      {brands.length > 0 && (
        <div className="space-y-2.5 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-fg">Thương hiệu</h3>
            {params.brandSlug && (
              <button
                type="button"
                onClick={() => navigateWithPatch({ brandSlug: undefined })}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Bỏ lọc
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {brands.map((brand) => {
              const active = params.brandSlug === brand.slug;
              return (
                <button
                  key={brand.brandId}
                  type="button"
                  onClick={() =>
                    navigateWithPatch({
                      brandSlug: active ? undefined : brand.slug,
                    })
                  }
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-shell font-semibold text-shell-fg"
                      : "bg-surface-subtle text-fg-muted hover:bg-surface-hover hover:text-fg",
                  )}
                >
                  {brand.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <form
        onSubmit={applyPriceRange}
        className="space-y-2.5 border-t border-border pt-6"
      >
        <h3 className="text-xs font-bold text-fg">Khoảng giá (VNĐ)</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={1000}
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            placeholder="Từ"
            className="tabular-nums h-9 rounded-md border border-border-strong/75 bg-surface px-2.5 text-xs text-fg outline-none focus:border-primary"
          />
          <input
            type="number"
            min={0}
            step={1000}
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            placeholder="Đến"
            className="tabular-nums h-9 rounded-md border border-border-strong/75 bg-surface px-2.5 text-xs text-fg outline-none focus:border-primary"
          />
        </div>
        <Button type="submit" variant="soft" size="sm" className="w-full">
          Lọc theo giá
        </Button>
      </form>

      {/* Dynamic EAV Attributes */}
      {attributes.map((attr) => {
        const selected = attrsMap[attr.slug] ?? [];
        return (
          <div
            key={attr.attributeId}
            className="space-y-2.5 border-t border-border pt-6"
          >
            <h3 className="text-xs font-bold text-fg">
              {attr.name}
              {attr.unit ? ` (${attr.unit})` : ""}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {attr.values.map((val) => {
                const active = selected.includes(val);
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => toggleAttrValue(attr.slug, val)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "bg-shell font-semibold text-shell-fg"
                        : "bg-surface-subtle text-fg-muted hover:bg-surface-hover hover:text-fg",
                    )}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
