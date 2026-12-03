import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  { label: "Dưới 500.000đ", min: undefined, max: 500_000 },
  { label: "500.000đ – 1.000.000đ", min: 500_000, max: 1_000_000 },
  { label: "1.000.000đ – 2.000.000đ", min: 1_000_000, max: 2_000_000 },
  { label: "Trên 2.000.000đ", min: 2_000_000, max: undefined },
] as const;

export interface FilterSidebarProps {
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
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
  return (
    <div>
      <button
        type="button"
        onClick={() => onSelect(isActive ? undefined : node.slug)}
        style={{ paddingLeft: `${depth * 12}px` }}
        className={cn(
          "flex w-full items-center justify-between rounded-md py-1.5 pr-2 text-left text-sm transition-colors cursor-pointer",
          isActive
            ? "font-semibold text-foreground"
            : "text-foreground-muted hover:text-foreground"
        )}
      >
        <span className="truncate">{node.name}</span>
        {node.productCount > 0 && (
          <span className="price-text ml-2 text-xs text-foreground-subtle">
            {node.productCount}
          </span>
        )}
      </button>
      {node.children.length > 0 && (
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
}: FilterSidebarProps) {
  const priceFieldId = useId();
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

  const selectedAttrs = parseAttrsParam(params.attrs);

  const handleToggleAttr = (slug: string, value: string, checked: boolean) => {
    const current = selectedAttrs[slug] ?? [];
    const nextValues = checked
      ? Array.from(new Set([...current, value]))
      : current.filter((v) => v !== value);
    const nextMap = { ...selectedAttrs, [slug]: nextValues };
    onChange({ attrs: serializeAttrsParam(nextMap) });
  };

  const handleApplyPrice = () => {
    const min = minInput.trim() ? Number(minInput.trim()) : undefined;
    const max = maxInput.trim() ? Number(maxInput.trim()) : undefined;
    onChange({
      minPrice: min !== undefined && !Number.isNaN(min) && min >= 0 ? min : undefined,
      maxPrice: max !== undefined && !Number.isNaN(max) && max >= 0 ? max : undefined,
    });
  };

  const hasAnyFilter = Boolean(
    params.categorySlug ||
      params.brandSlug ||
      params.collectionSlug ||
      params.minPrice !== undefined ||
      params.maxPrice !== undefined ||
      params.hasPromotion ||
      params.promotionId !== undefined ||
      params.attrs
  );

  return (
    <div className="space-y-1">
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
            className="text-xs font-medium text-foreground-muted underline-offset-2 hover:text-foreground hover:underline cursor-pointer"
          >
            Đặt lại
          </button>
        )}
      </div>

      <AccordionItem title="Danh mục" defaultOpen>
        {categoriesQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        ) : (
          <div className="space-y-0.5">
            {(categoriesQuery.data ?? []).map((node) => (
              <CategoryBranch
                key={node.categoryId}
                node={node}
                activeSlug={params.categorySlug}
                onSelect={(slug) => onChange({ categorySlug: slug })}
              />
            ))}
          </div>
        )}
      </AccordionItem>

      <AccordionItem title="Khoảng giá" defaultOpen>
        <div className="space-y-3">
          <div className="space-y-1">
            {PRICE_PRESETS.map((preset) => {
              const active =
                params.minPrice === preset.min && params.maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    if (active) {
                      setMinInput("");
                      setMaxInput("");
                      onChange({ minPrice: undefined, maxPrice: undefined });
                    } else {
                      setMinInput(preset.min !== undefined ? String(preset.min) : "");
                      setMaxInput(preset.max !== undefined ? String(preset.max) : "");
                      onChange({ minPrice: preset.min, maxPrice: preset.max });
                    }
                  }}
                  className={cn(
                    "block w-full rounded-md py-1 text-left text-xs transition-colors cursor-pointer",
                    active
                      ? "font-semibold text-foreground"
                      : "text-foreground-muted hover:text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Input
              id={`${priceFieldId}-min`}
              name="minPrice"
              aria-label="Giá tối thiểu"
              type="number"
              min={0}
              placeholder="Từ (đ)"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              className="h-8 text-xs price-text"
            />
            <Input
              id={`${priceFieldId}-max`}
              name="maxPrice"
              aria-label="Giá tối đa"
              type="number"
              min={0}
              placeholder="Đến (đ)"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              className="h-8 text-xs price-text"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleApplyPrice}
          >
            Áp dụng giá
          </Button>
        </div>
      </AccordionItem>

      <AccordionItem title="Ưu đãi">
        <label className="flex items-center gap-2.5 text-sm text-foreground-muted hover:text-foreground cursor-pointer">
          <Checkbox
            checked={params.hasPromotion === true}
            onCheckedChange={(checked) =>
              onChange({ hasPromotion: checked ? true : undefined })
            }
          />
          <span>Đang có khuyến mãi</span>
        </label>
      </AccordionItem>

      {(brandsQuery.data?.items.length ?? 0) > 0 && (
        <AccordionItem title="Thương hiệu">
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {brandsQuery.data?.items.map((brand) => {
              const active = params.brandSlug === brand.slug;
              return (
                <button
                  key={brand.brandId}
                  type="button"
                  onClick={() =>
                    onChange({ brandSlug: active ? undefined : brand.slug })
                  }
                  className={cn(
                    "block w-full rounded-md py-1 text-left text-sm transition-colors cursor-pointer",
                    active
                      ? "font-semibold text-foreground"
                      : "text-foreground-muted hover:text-foreground"
                  )}
                >
                  {brand.name}
                </button>
              );
            })}
          </div>
        </AccordionItem>
      )}

      {(collectionsQuery.data?.items.length ?? 0) > 0 && (
        <AccordionItem title="Bộ sưu tập">
          <div className="space-y-1.5">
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
                    "block w-full rounded-md py-1 text-left text-sm transition-colors cursor-pointer",
                    active
                      ? "font-semibold text-foreground"
                      : "text-foreground-muted hover:text-foreground"
                  )}
                >
                  {col.name}
                </button>
              );
            })}
          </div>
        </AccordionItem>
      )}

      {(filtersQuery.data?.attributes ?? [])
        .filter((attr) => attr.values.length > 0)
        .map((attr) => {
          const checkedValues = selectedAttrs[attr.slug] ?? [];
          return (
            <AccordionItem
              key={attr.attributeId}
              title={attr.unit ? `${attr.name} (${attr.unit})` : attr.name}
              defaultOpen={checkedValues.length > 0}
            >
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {attr.values.map((val) => {
                  const isChecked = checkedValues.includes(val);
                  return (
                    <label
                      key={val}
                      className="flex items-center gap-2.5 text-sm text-foreground-muted hover:text-foreground cursor-pointer"
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={(checked) =>
                          handleToggleAttr(attr.slug, val, checked)
                        }
                      />
                      <span>{val}</span>
                    </label>
                  );
                })}
              </div>
            </AccordionItem>
          );
        })}
    </div>
  );
}
