"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { X } from "@phosphor-icons/react";
import { formatVND } from "@/lib/format";
import {
  buildCatalogSearchParams,
  parseAttrsParam,
  serializeAttrsParam,
} from "../filter-params";
import type { CatalogQueryParams } from "../types";

interface Chip {
  key: string;
  label: string;
  onRemove: () => void;
}

export function ActiveFilterChips({ params }: { params: CatalogQueryParams }) {
  const router = useRouter();

  const navigateWithPatch = React.useCallback(
    (patch: Partial<CatalogQueryParams>) => {
      const merged: CatalogQueryParams = { ...params, ...patch, page: 1 };
      const qs = buildCatalogSearchParams(merged).toString();
      router.push(qs ? `/catalog?${qs}` : "/catalog");
    },
    [params, router],
  );

  const chips: Chip[] = [];

  if (params.keyword) {
    chips.push({
      key: "keyword",
      label: `Từ khóa: "${params.keyword}"`,
      onRemove: () => navigateWithPatch({ keyword: undefined }),
    });
  }
  if (params.categorySlug) {
    chips.push({
      key: "category",
      label: `Gian hàng: ${params.categorySlug}`,
      onRemove: () => navigateWithPatch({ categorySlug: undefined }),
    });
  }
  if (params.brandSlug) {
    chips.push({
      key: "brand",
      label: `Thương hiệu: ${params.brandSlug}`,
      onRemove: () => navigateWithPatch({ brandSlug: undefined }),
    });
  }
  if (params.collectionSlug) {
    chips.push({
      key: "collection",
      label: `Tuyển chọn: ${params.collectionSlug}`,
      onRemove: () => navigateWithPatch({ collectionSlug: undefined }),
    });
  }
  if (params.hasPromotion) {
    chips.push({
      key: "promo",
      label: "Đang giảm giá",
      onRemove: () => navigateWithPatch({ hasPromotion: undefined }),
    });
  }
  if (params.promotionId !== undefined) {
    chips.push({
      key: "promoId",
      label: `Chương trình #${params.promotionId}`,
      onRemove: () => navigateWithPatch({ promotionId: undefined }),
    });
  }
  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const minText =
      params.minPrice !== undefined ? formatVND(params.minPrice) : "0₫";
    const maxText =
      params.maxPrice !== undefined ? formatVND(params.maxPrice) : "∞";
    chips.push({
      key: "price",
      label: `Giá: ${minText} – ${maxText}`,
      onRemove: () =>
        navigateWithPatch({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  const attrsMap = parseAttrsParam(params.attrs);
  for (const [slug, values] of Object.entries(attrsMap)) {
    for (const val of values) {
      chips.push({
        key: `attr-${slug}-${val}`,
        label: `${slug}: ${val}`,
        onRemove: () => {
          const nextValues = values.filter((v) => v !== val);
          const nextMap = { ...attrsMap, [slug]: nextValues };
          navigateWithPatch({ attrs: serializeAttrsParam(nextMap) });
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
          className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-[#cfe5dc]"
        >
          <span>{chip.label}</span>
          <X size={12} weight="bold" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => router.push("/catalog")}
        className="px-1 text-xs font-semibold text-fg-muted hover:text-primary hover:underline"
      >
        Xóa tất cả
      </button>
    </div>
  );
}
