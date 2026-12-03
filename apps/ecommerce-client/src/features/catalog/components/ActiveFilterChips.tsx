import { X } from "@phosphor-icons/react";
import { formatVND } from "@/lib/format";
import { parseAttrsParam, serializeAttrsParam } from "../filterParams";
import type { CatalogQueryParams } from "../types";

export interface ActiveFilterChipsProps {
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
}

interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

export function ActiveFilterChips({
  params,
  onChange,
  onReset,
}: ActiveFilterChipsProps) {
  const chips: FilterChip[] = [];

  if (params.keyword) {
    chips.push({
      key: "keyword",
      label: `Từ khóa: "${params.keyword}"`,
      onRemove: () => onChange({ keyword: undefined }),
    });
  }

  if (params.categorySlug) {
    chips.push({
      key: "categorySlug",
      label: `Danh mục: ${params.categorySlug}`,
      onRemove: () => onChange({ categorySlug: undefined }),
    });
  }

  if (params.brandSlug) {
    chips.push({
      key: "brandSlug",
      label: `Thương hiệu: ${params.brandSlug}`,
      onRemove: () => onChange({ brandSlug: undefined }),
    });
  }

  if (params.collectionSlug) {
    chips.push({
      key: "collectionSlug",
      label: `Bộ sưu tập: ${params.collectionSlug}`,
      onRemove: () => onChange({ collectionSlug: undefined }),
    });
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const label =
      params.minPrice !== undefined && params.maxPrice !== undefined
        ? `Giá: ${formatVND(params.minPrice)} – ${formatVND(params.maxPrice)}`
        : params.minPrice !== undefined
          ? `Giá từ ${formatVND(params.minPrice)}`
          : `Giá đến ${formatVND(params.maxPrice)}`;
    chips.push({
      key: "price",
      label,
      onRemove: () => onChange({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  if (params.hasPromotion) {
    chips.push({
      key: "hasPromotion",
      label: "Đang khuyến mãi",
      onRemove: () => onChange({ hasPromotion: undefined }),
    });
  }

  if (params.promotionId !== undefined) {
    chips.push({
      key: "promotionId",
      label: `Chương trình #${params.promotionId}`,
      onRemove: () => onChange({ promotionId: undefined }),
    });
  }

  const attrsMap = parseAttrsParam(params.attrs);
  for (const [slug, values] of Object.entries(attrsMap)) {
    for (const val of values) {
      chips.push({
        key: `attr-${slug}-${val}`,
        label: `${slug}: ${val}`,
        onRemove: () => {
          const nextMap = {
            ...attrsMap,
            [slug]: (attrsMap[slug] ?? []).filter((v) => v !== val),
          };
          onChange({ attrs: serializeAttrsParam(nextMap) });
        },
      });
    }
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 rounded-pill border border-border bg-surface-subtle px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-hover cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="h-3 w-3 text-foreground-muted" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="px-2 py-1 text-xs font-medium text-foreground-muted underline-offset-2 hover:text-foreground hover:underline cursor-pointer"
      >
        Xóa tất cả
      </button>
    </div>
  );
}
