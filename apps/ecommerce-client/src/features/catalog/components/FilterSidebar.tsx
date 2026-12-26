import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { CaretRight, Check, MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AccordionItem } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useBrands,
  useCategoryTree,
  useCollections,
  useProductFilters,
} from "../hooks";
import { parseAttrsParam, serializeAttrsParam } from "../filterParams";
import type { CatalogQueryParams, CategoryTreeNode } from "../types";

const PRICE_PRESETS = [
  { label: "Dưới 50k", min: undefined, max: 50_000 },
  { label: "50k – 200k", min: 50_000, max: 200_000 },
  { label: "200k – 500k", min: 200_000, max: 500_000 },
  { label: "Trên 500k", min: 500_000, max: undefined },
] as const;

const DEFAULT_CATEGORY_LIMIT = 6;
const DEFAULT_BRAND_LIMIT = 5;
const DEFAULT_ATTR_LIMIT = 8;

export interface FilterSidebarProps {
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
  hideHeader?: boolean;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function hasActiveDescendant(
  node: CategoryTreeNode,
  activeSlug?: string
): boolean {
  if (!activeSlug) return false;
  if (node.slug === activeSlug) return true;
  return node.children.some((child) => hasActiveDescendant(child, activeSlug));
}

function FilterCountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="price-text inline-flex h-4 min-w-[18px] items-center justify-center rounded-pill bg-primary-soft px-1.5 text-[11px] font-semibold text-primary">
      {count}
    </span>
  );
}

function CategoryBranch({
  node,
  activeSlug,
  onSelect,
  depth = 0,
}: {
  node: CategoryTreeNode;
  activeSlug?: string;
  onSelect: (slug: string | undefined) => void;
  depth?: number;
}) {
  const isActive = activeSlug === node.slug;
  const hasChildren = node.children.length > 0;
  const containsActive = hasActiveDescendant(node, activeSlug);
  const [expanded, setExpanded] = useState(containsActive);

  useEffect(() => {
    if (containsActive) {
      setExpanded(true);
    }
  }, [containsActive]);

  return (
    <div>
      <div
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className={cn(
          "-mx-2 flex min-h-[34px] w-[calc(100%+16px)] items-center justify-between gap-1 rounded-md pr-1 text-[13px] transition-colors",
          isActive
            ? "bg-primary-soft font-semibold text-primary"
            : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
        )}
      >
        <button
          type="button"
          onClick={() => onSelect(isActive ? undefined : node.slug)}
          className="flex min-w-0 flex-1 items-center justify-between py-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <span className="truncate">{node.name}</span>
          {node.productCount > 0 && (
            <span className="price-text ml-2 shrink-0 text-xs text-foreground-subtle">
              {node.productCount}
            </span>
          )}
        </button>

        {hasChildren && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={
              expanded ? `Thu gọn ${node.name}` : `Mở rộng ${node.name}`
            }
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-foreground-subtle transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CaretRight
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                expanded && "rotate-90"
              )}
              weight="bold"
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {hasChildren && expanded && (
        <div className="space-y-0.5">
          {node.children.map((child) => (
            <CategoryBranch
              key={child.categoryId}
              node={child}
              activeSlug={activeSlug}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FilterSidebar({
  params,
  onChange,
  onReset,
  hideHeader = false,
}: FilterSidebarProps) {
  const priceFieldId = useId();
  const brandSearchId = useId();
  const categoriesQuery = useCategoryTree();
  const brandsQuery = useBrands();
  const collectionsQuery = useCollections();
  const filtersQuery = useProductFilters();

  const [minInput, setMinInput] = useState(
    params.minPrice !== undefined ? String(params.minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState(
    params.maxPrice !== undefined ? String(params.maxPrice) : ""
  );
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [brandKeyword, setBrandKeyword] = useState("");
  const [expandedAttrs, setExpandedAttrs] = useState<Record<number, boolean>>({});

  // Sync local inputs when URL/chips reset or remove price filter
  useEffect(() => {
    setMinInput(params.minPrice !== undefined ? String(params.minPrice) : "");
    setMaxInput(params.maxPrice !== undefined ? String(params.maxPrice) : "");
  }, [params.minPrice, params.maxPrice]);

  const selectedAttrs = parseAttrsParam(params.attrs);

  const handleToggleAttr = (slug: string, value: string, checked: boolean) => {
    const current = selectedAttrs[slug] ?? [];
    const nextValues = checked
      ? Array.from(new Set([...current, value]))
      : current.filter((v) => v !== value);
    const nextMap = { ...selectedAttrs, [slug]: nextValues };
    onChange({ attrs: serializeAttrsParam(nextMap) });
  };

  const handleApplyPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const rawMin = minInput.trim() ? Number(minInput.trim()) : undefined;
    const rawMax = maxInput.trim() ? Number(maxInput.trim()) : undefined;
    let min =
      rawMin !== undefined && !Number.isNaN(rawMin) && rawMin >= 0
        ? rawMin
        : undefined;
    let max =
      rawMax !== undefined && !Number.isNaN(rawMax) && rawMax >= 0
        ? rawMax
        : undefined;

    if (min !== undefined && max !== undefined && min > max) {
      [min, max] = [max, min];
      setMinInput(String(min));
      setMaxInput(String(max));
    }

    onChange({ minPrice: min, maxPrice: max });
  };

  const allCategories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  );
  const activeCatIndex = params.categorySlug
    ? allCategories.findIndex((node) =>
        hasActiveDescendant(node, params.categorySlug)
      )
    : -1;
  const shouldExpandCategories =
    showAllCategories || activeCatIndex >= DEFAULT_CATEGORY_LIMIT;
  const visibleCategories = shouldExpandCategories
    ? allCategories
    : allCategories.slice(0, DEFAULT_CATEGORY_LIMIT);
  const hiddenCategoryCount = Math.max(
    0,
    allCategories.length - DEFAULT_CATEGORY_LIMIT
  );

  const allBrands = useMemo(
    () => brandsQuery.data?.items ?? [],
    [brandsQuery.data?.items]
  );
  const normalizedBrandQuery = normalizeSearchText(brandKeyword);
  const filteredBrands = useMemo(() => {
    if (!normalizedBrandQuery) return allBrands;
    return allBrands.filter((b) =>
      normalizeSearchText(b.name).includes(normalizedBrandQuery)
    );
  }, [allBrands, normalizedBrandQuery]);

  const activeBrandIndex = params.brandSlug
    ? filteredBrands.findIndex((b) => b.slug === params.brandSlug)
    : -1;
  const shouldExpandBrands =
    Boolean(normalizedBrandQuery) ||
    showAllBrands ||
    activeBrandIndex >= DEFAULT_BRAND_LIMIT;
  const visibleBrands = shouldExpandBrands
    ? filteredBrands
    : filteredBrands.slice(0, DEFAULT_BRAND_LIMIT);
  const hiddenBrandCount = Math.max(
    0,
    filteredBrands.length - DEFAULT_BRAND_LIMIT
  );

  const hasPriceFilter =
    params.minPrice !== undefined || params.maxPrice !== undefined;
  const isPromoActive = params.hasPromotion === true;

  const hasAnyFilter = Boolean(
    params.categorySlug ||
      params.brandSlug ||
      params.collectionSlug ||
      hasPriceFilter ||
      params.hasPromotion ||
      params.promotionId !== undefined ||
      params.attrs
  );

  return (
    <div className="space-y-0.5">
      {!hideHeader && (
        <div className="flex items-center justify-between pb-2">
          <span className="text-sm font-semibold text-foreground">Bộ lọc</span>
          {hasAnyFilter && (
            <button
              type="button"
              onClick={() => {
                setMinInput("");
                setMaxInput("");
                onReset();
              }}
              className="rounded-sm text-xs font-medium text-primary underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Đặt lại
            </button>
          )}
        </div>
      )}

      {/* 1-Line Quick Toggle: Promotions */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <span className="text-[13px] font-semibold text-foreground">
          Đang khuyến mãi
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={isPromoActive}
          aria-label="Chỉ xem sản phẩm đang khuyến mãi"
          onClick={() =>
            onChange({ hasPromotion: isPromoActive ? undefined : true })
          }
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 items-center rounded-pill transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isPromoActive ? "bg-primary" : "bg-border-strong"
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 rounded-full bg-surface shadow-sm transition-transform",
              isPromoActive ? "translate-x-[18px]" : "translate-x-0.5"
            )}
          />
        </button>
      </div>

      {/* Category Tree */}
      <AccordionItem
        title="Danh mục"
        badge={<FilterCountBadge count={params.categorySlug ? 1 : 0} />}
        defaultOpen
      >
        {categoriesQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-7 w-3/4 rounded-md" />
            <Skeleton className="h-7 w-2/3 rounded-md" />
            <Skeleton className="h-7 w-4/5 rounded-md" />
          </div>
        ) : (
          <div className="space-y-0.5">
            {visibleCategories.map((node) => (
              <CategoryBranch
                key={node.categoryId}
                node={node}
                activeSlug={params.categorySlug}
                onSelect={(slug) => onChange({ categorySlug: slug })}
              />
            ))}
            {hiddenCategoryCount > 0 && activeCatIndex < DEFAULT_CATEGORY_LIMIT && (
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="mt-1 inline-flex min-h-[32px] items-center rounded-sm text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {showAllCategories
                  ? "Thu gọn"
                  : `Xem thêm (${hiddenCategoryCount})`}
              </button>
            )}
          </div>
        )}
      </AccordionItem>

      {/* Price Range: 2x2 Preset Grid + Enter-ready Form */}
      <AccordionItem
        title="Khoảng giá"
        badge={<FilterCountBadge count={hasPriceFilter ? 1 : 0} />}
        defaultOpen
      >
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {PRICE_PRESETS.map((preset) => {
              const active =
                params.minPrice === preset.min && params.maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (active) {
                      onChange({ minPrice: undefined, maxPrice: undefined });
                    } else {
                      onChange({ minPrice: preset.min, maxPrice: preset.max });
                    }
                  }}
                  className={cn(
                    "inline-flex min-h-[34px] items-center justify-center rounded-md border px-2 py-1 text-center text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary/40 bg-primary-soft font-semibold text-primary"
                      : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleApplyPrice} className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Input
                id={`${priceFieldId}-min`}
                name="minPrice"
                aria-label="Giá tối thiểu"
                type="number"
                min={0}
                placeholder="Từ (₫)"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                className="price-text h-9 text-xs"
              />
              <Input
                id={`${priceFieldId}-max`}
                name="maxPrice"
                aria-label="Giá tối đa"
                type="number"
                min={0}
                placeholder="Đến (₫)"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                className="price-text h-9 text-xs"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full text-xs"
            >
              Áp dụng giá
            </Button>
          </form>
        </div>
      </AccordionItem>

      {/* Brands with Quick Search */}
      {allBrands.length > 0 && (
        <AccordionItem
          title="Thương hiệu"
          badge={<FilterCountBadge count={params.brandSlug ? 1 : 0} />}
          defaultOpen={Boolean(params.brandSlug)}
        >
          <div className="space-y-2">
            {allBrands.length > 6 && (
              <div className="relative">
                <MagnifyingGlass
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-subtle"
                  aria-hidden="true"
                />
                <Input
                  id={brandSearchId}
                  type="search"
                  aria-label="Tìm thương hiệu"
                  placeholder="Tìm thương hiệu..."
                  value={brandKeyword}
                  onChange={(e) => setBrandKeyword(e.target.value)}
                  className="h-8 pl-8 text-xs"
                />
              </div>
            )}

            <div className="space-y-0.5">
              {visibleBrands.length === 0 ? (
                <p className="py-1 text-xs text-foreground-subtle">
                  Không tìm thấy thương hiệu phù hợp.
                </p>
              ) : (
                visibleBrands.map((brand) => {
                  const active = params.brandSlug === brand.slug;
                  return (
                    <button
                      key={brand.brandId}
                      type="button"
                      onClick={() =>
                        onChange({
                          brandSlug: active ? undefined : brand.slug,
                        })
                      }
                      className={cn(
                        "-mx-2 flex min-h-[34px] w-[calc(100%+16px)] items-center justify-between gap-2 rounded-md px-2 text-left text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "bg-primary-soft font-semibold text-primary"
                          : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                      )}
                    >
                      <span className="truncate">{brand.name}</span>
                      {active && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          weight="bold"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })
              )}

              {!normalizedBrandQuery &&
                hiddenBrandCount > 0 &&
                activeBrandIndex < DEFAULT_BRAND_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllBrands((prev) => !prev)}
                    className="mt-1 inline-flex min-h-[32px] items-center rounded-sm text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showAllBrands
                      ? "Thu gọn"
                      : `Xem thêm (${hiddenBrandCount})`}
                  </button>
                )}
            </div>
          </div>
        </AccordionItem>
      )}

      {/* Collections */}
      {(collectionsQuery.data?.items.length ?? 0) > 0 && (
        <AccordionItem
          title="Bộ sưu tập"
          badge={<FilterCountBadge count={params.collectionSlug ? 1 : 0} />}
          defaultOpen={Boolean(params.collectionSlug)}
        >
          <div className="space-y-0.5">
            {collectionsQuery.data?.items.map((col) => {
              const active = params.collectionSlug === col.slug;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    onChange({ collectionSlug: active ? undefined : col.slug })
                  }
                  className={cn(
                    "-mx-2 flex min-h-[34px] w-[calc(100%+16px)] items-center justify-between gap-2 rounded-md px-2 text-left text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary-soft font-semibold text-primary"
                      : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground"
                  )}
                >
                  <span className="truncate">{col.name}</span>
                  {active && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      weight="bold"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </AccordionItem>
      )}

      {/* Product Attributes as Multi-select Chips */}
      {(filtersQuery.data?.attributes ?? [])
        .filter((attr) => attr.values.length > 0)
        .map((attr) => {
          const checkedValues = selectedAttrs[attr.slug] ?? [];
          const hasHiddenSelected = checkedValues.some(
            (v) => attr.values.indexOf(v) >= DEFAULT_ATTR_LIMIT
          );
          const isExpanded =
            Boolean(expandedAttrs[attr.attributeId]) || hasHiddenSelected;
          const visibleValues = isExpanded
            ? attr.values
            : attr.values.slice(0, DEFAULT_ATTR_LIMIT);
          const hiddenValCount = Math.max(
            0,
            attr.values.length - DEFAULT_ATTR_LIMIT
          );

          return (
            <AccordionItem
              key={attr.attributeId}
              title={attr.unit ? `${attr.name} (${attr.unit})` : attr.name}
              badge={<FilterCountBadge count={checkedValues.length} />}
              defaultOpen={checkedValues.length > 0}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {visibleValues.map((val) => {
                    const isChecked = checkedValues.includes(val);
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={isChecked}
                        onClick={() =>
                          handleToggleAttr(attr.slug, val, !isChecked)
                        }
                        className={cn(
                          "inline-flex min-h-[32px] items-center rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isChecked
                            ? "border-primary/40 bg-primary-soft font-semibold text-primary"
                            : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                        )}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>

                {hiddenValCount > 0 && !hasHiddenSelected && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedAttrs((prev) => ({
                        ...prev,
                        [attr.attributeId]: !isExpanded,
                      }))
                    }
                    className="inline-flex min-h-[30px] items-center rounded-sm text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {isExpanded ? "Thu gọn" : `Xem thêm (${hiddenValCount})`}
                  </button>
                )}
              </div>
            </AccordionItem>
          );
        })}
    </div>
  );
}
