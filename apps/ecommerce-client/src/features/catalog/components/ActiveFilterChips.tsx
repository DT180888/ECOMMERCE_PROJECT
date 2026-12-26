import { useMemo } from "react";
import { X } from "@phosphor-icons/react";
import { formatVND } from "@/lib/format";
import {
  useBrands,
  useCategoryTree,
  useCollections,
  useProductFilters,
} from "../hooks";
import { parseAttrsParam, serializeAttrsParam } from "../filterParams";
import type { CatalogQueryParams, CategoryTreeNode } from "../types";

export interface ActiveFilterChipsProps {
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
  hideHasPromotion?: boolean;
}

interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

function findCategoryName(
  nodes: CategoryTreeNode[],
  slug: string
): string | undefined {
  for (const node of nodes) {
    if (node.slug === slug) return node.name;
    if (node.children?.length) {
      const childMatch = findCategoryName(node.children, slug);
      if (childMatch) return childMatch;
    }
  }
  return undefined;
}

export function ActiveFilterChips({
  params,
  onChange,
  onReset,
  hideHasPromotion = false,
}: ActiveFilterChipsProps) {
  const categoriesQuery = useCategoryTree();
  const brandsQuery = useBrands();
  const collectionsQuery = useCollections();
  const filtersQuery = useProductFilters();

  const categoryName = useMemo(() => {
    if (!params.categorySlug) return undefined;
    return (
      findCategoryName(categoriesQuery.data ?? [], params.categorySlug) ??
      params.categorySlug
    );
  }, [categoriesQuery.data, params.categorySlug]);

  const brandName = useMemo(() => {
    if (!params.brandSlug) return undefined;
    return (
      brandsQuery.data?.items.find((b) => b.slug === params.brandSlug)?.name ??
      params.brandSlug
    );
  }, [brandsQuery.data?.items, params.brandSlug]);

  const collectionName = useMemo(() => {
    if (!params.collectionSlug) return undefined;
    return (
      collectionsQuery.data?.items.find((c) => c.slug === params.collectionSlug)
        ?.name ?? params.collectionSlug
    );
  }, [collectionsQuery.data?.items, params.collectionSlug]);

  const attrNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const attr of filtersQuery.data?.attributes ?? []) {
      map.set(attr.slug, attr.name);
    }
    return map;
  }, [filtersQuery.data?.attributes]);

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
      label: `Danh mục: ${categoryName}`,
      onRemove: () => onChange({ categorySlug: undefined }),
    });
  }

  if (params.brandSlug) {
    chips.push({
      key: "brandSlug",
      label: `Thương hiệu: ${brandName}`,
      onRemove: () => onChange({ brandSlug: undefined }),
    });
  }

  if (params.collectionSlug) {
    chips.push({
      key: "collectionSlug",
      label: `Bộ sưu tập: ${collectionName}`,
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

  if (params.hasPromotion && !hideHasPromotion) {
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
    const attrLabel = attrNameMap.get(slug) ?? slug;
    for (const val of values) {
      chips.push({
        key: `attr-${slug}-${val}`,
        label: `${attrLabel}: ${val}`,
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
    <div className="no-scrollbar -my-1 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 py-1 sm:px-0 md:my-0 md:flex-wrap md:overflow-visible md:p-0">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-pill border border-border bg-primary-soft px-3 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{chip.label}</span>
          <X className="h-3.5 w-3.5 shrink-0" weight="bold" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="min-h-[32px] shrink-0 rounded-sm px-2 text-xs font-medium text-foreground-muted underline-offset-2 hover:text-foreground hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Xóa bộ lọc
      </button>
    </div>
  );
}
