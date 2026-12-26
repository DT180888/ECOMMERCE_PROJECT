import { useMemo } from "react";
import { cn } from "@/lib/cn";
import type { SkuItem } from "../types";

export interface SkuSelectorProps {
  skus: SkuItem[];
  selectedSkuId: number | null;
  onSelectSku: (sku: SkuItem) => void;
}

interface OptionGroup {
  attributeSlug: string;
  attributeName: string;
  values: string[];
}

export function SkuSelector({
  skus,
  selectedSkuId,
  onSelectSku,
}: SkuSelectorProps) {
  const activeSkus = useMemo(() => skus.filter((s) => s.isActive), [skus]);

  const optionGroups = useMemo<OptionGroup[]>(() => {
    const groupMap = new Map<string, { name: string; values: Set<string> }>();

    for (const sku of activeSkus) {
      for (const opt of sku.options) {
        let entry = groupMap.get(opt.attributeSlug);
        if (!entry) {
          entry = { name: opt.attributeName, values: new Set<string>() };
          groupMap.set(opt.attributeSlug, entry);
        }
        entry.values.add(opt.value);
      }
    }

    return Array.from(groupMap.entries()).map(([slug, data]) => ({
      attributeSlug: slug,
      attributeName: data.name,
      values: Array.from(data.values),
    }));
  }, [activeSkus]);

  const selectedSku = useMemo(
    () =>
      activeSkus.find((s) => s.skuId === selectedSkuId) ??
      activeSkus[0] ??
      null,
    [activeSkus, selectedSkuId]
  );

  if (activeSkus.length === 0) {
    return (
      <p className="text-sm text-foreground-muted">
        Sản phẩm hiện tạm ngừng kinh doanh.
      </p>
    );
  }

  // Fallback when SKUs have no option metadata (e.g. single default SKU or code-only variants)
  if (optionGroups.length === 0) {
    if (activeSkus.length === 1) return null;
    return (
      <div className="space-y-2.5">
        <span className="text-sm font-medium text-foreground">Phân loại</span>
        <div className="flex flex-wrap gap-2">
          {activeSkus.map((sku) => {
            const isSelected = selectedSku?.skuId === sku.skuId;
            const disabled = sku.available <= 0;
            return (
              <button
                key={sku.skuId}
                type="button"
                disabled={disabled}
                onClick={() => onSelectSku(sku)}
                className={cn(
                  "min-h-[44px] rounded-md border px-3.5 py-2 text-xs font-medium transition-colors sm:min-h-[38px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-foreground hover:border-border-strong",
                  disabled && "cursor-not-allowed opacity-40 line-through"
                )}
              >
                {sku.skuCode}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const selectedOptionMap = new Map<string, string>(
    (selectedSku?.options ?? []).map((o) => [o.attributeSlug, o.value])
  );

  const handleSelectOption = (attrSlug: string, value: string) => {
    const desired = new Map(selectedOptionMap);
    desired.set(attrSlug, value);

    // Prefer exact match across all selected attributes that is in stock
    const exactInStock = activeSkus.find(
      (sku) =>
        sku.available > 0 &&
        Array.from(desired.entries()).every(([slug, val]) =>
          sku.options.some((o) => o.attributeSlug === slug && o.value === val)
        )
    );
    if (exactInStock) {
      onSelectSku(exactInStock);
      return;
    }

    // Fallback to exact match even if out of stock
    const exactAny = activeSkus.find((sku) =>
      Array.from(desired.entries()).every(([slug, val]) =>
        sku.options.some((o) => o.attributeSlug === slug && o.value === val)
      )
    );
    if (exactAny) {
      onSelectSku(exactAny);
      return;
    }

    // Fallback to any in-stock SKU matching the clicked option
    const partialInStock = activeSkus.find(
      (sku) =>
        sku.available > 0 &&
        sku.options.some(
          (o) => o.attributeSlug === attrSlug && o.value === value
        )
    );
    if (partialInStock) {
      onSelectSku(partialInStock);
    }
  };

  return (
    <div className="space-y-4">
      {optionGroups.map((group) => {
        const currentValue = selectedOptionMap.get(group.attributeSlug);
        return (
          <div key={group.attributeSlug} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">
                {group.attributeName}
              </span>
              {currentValue && (
                <span className="text-foreground-muted">{currentValue}</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {group.values.map((val) => {
                const isSelected = currentValue === val;
                const hasInStockOption = activeSkus.some(
                  (sku) =>
                    sku.available > 0 &&
                    sku.options.some(
                      (o) =>
                        o.attributeSlug === group.attributeSlug &&
                        o.value === val
                    )
                );

                return (
                  <button
                    key={val}
                    type="button"
                    disabled={!hasInStockOption}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(group.attributeSlug, val)}
                    className={cn(
                      "min-h-[44px] min-w-[44px] rounded-md border px-3.5 py-2 text-xs font-medium transition-colors sm:min-h-[38px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-subtle",
                      !hasInStockOption &&
                        "cursor-not-allowed opacity-40 line-through hover:border-border hover:bg-surface"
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
