"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  buildCatalogHref,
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

  const patchHref = (patch: Partial<CatalogQueryParams>) =>
    buildCatalogHref(params, { ...patch, page: 1 });

  const attrsMap = React.useMemo(
    () => parseAttrsParam(params.attrs),
    [params.attrs],
  );

  const toggleAttrHref = (slug: string, value: string) => {
    const current = attrsMap[slug] ?? [];
    const exists = current.includes(value);
    const nextList = exists
      ? current.filter((v) => v !== value)
      : [...current, value];
    const nextMap = { ...attrsMap, [slug]: nextList };
    return patchHref({ attrs: serializeAttrsParam(nextMap) });
  };

  const parsedMin = minPriceInput.trim() ? Number(minPriceInput) : undefined;
  const parsedMax = maxPriceInput.trim() ? Number(maxPriceInput) : undefined;
  const priceHref = patchHref({
    minPrice:
      parsedMin !== undefined && !Number.isNaN(parsedMin)
        ? parsedMin
        : undefined,
    maxPrice:
      parsedMax !== undefined && !Number.isNaN(parsedMax)
        ? parsedMax
        : undefined,
  });

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(priceHref, { scroll: false });
    onApplied?.();
  };

  return (
    <div className="space-y-7 text-sm">
      {/* Deal Filter Switch */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-fg">Trạng thái ưu đãi</h3>
        <Link
          href={patchHref({
            hasPromotion: params.hasPromotion ? undefined : true,
          })}
          scroll={false}
          onClick={() => onApplied?.()}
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
        </Link>
      </div>

      {/* Category Tree */}
      {categoryTree.length > 0 && (
        <div className="space-y-2.5 border-t border-border pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-fg">Gian hàng</h3>
            {params.categorySlug && (
              <Link
                href={patchHref({ categorySlug: undefined })}
                scroll={false}
                onClick={() => onApplied?.()}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Tất cả
              </Link>
            )}
          </div>

          <ul className="space-y-1">
            {categoryTree.map((cat) => {
              const active = params.categorySlug === cat.slug;
              return (
                <li key={cat.categoryId} className="space-y-1">
                  <Link
                    href={patchHref({
                      categorySlug: active ? undefined : cat.slug,
                    })}
                    scroll={false}
                    onClick={() => onApplied?.()}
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
                  </Link>

                  {cat.children?.length > 0 && (
                    <ul className="space-y-0.5 pl-4">
                      {cat.children.map((child) => {
                        const childActive = params.categorySlug === child.slug;
                        return (
                          <li key={child.categoryId}>
                            <Link
                              href={patchHref({
                                categorySlug: childActive
                                  ? undefined
                                  : child.slug,
                              })}
                              scroll={false}
                              onClick={() => onApplied?.()}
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
                            </Link>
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
              <Link
                href={patchHref({ brandSlug: undefined })}
                scroll={false}
                onClick={() => onApplied?.()}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Bỏ lọc
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {brands.map((brand) => {
              const active = params.brandSlug === brand.slug;
              return (
                <Link
                  key={brand.brandId}
                  href={patchHref({
                    brandSlug: active ? undefined : brand.slug,
                  })}
                  scroll={false}
                  onClick={() => onApplied?.()}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-shell font-semibold text-shell-fg"
                      : "bg-surface-subtle text-fg-muted hover:bg-surface-hover hover:text-fg",
                  )}
                >
                  {brand.name}
                </Link>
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
            name="minPrice"
            min={0}
            step={1000}
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            placeholder="Từ"
            className="tabular-nums h-9 rounded-md border border-border-strong/75 bg-surface px-2.5 text-xs text-fg outline-none focus:border-primary"
          />
          <input
            type="number"
            name="maxPrice"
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
                  <Link
                    key={val}
                    href={toggleAttrHref(attr.slug, val)}
                    scroll={false}
                    onClick={() => onApplied?.()}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "bg-shell font-semibold text-shell-fg"
                        : "bg-surface-subtle text-fg-muted hover:bg-surface-hover hover:text-fg",
                    )}
                  >
                    {val}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
