"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "@phosphor-icons/react";
import { formatVND } from "@/lib/format";
import {
  buildCatalogHref,
  parseAttrsParam,
  serializeAttrsParam,
} from "../filter-params";
import type { CatalogQueryParams } from "../types";

interface Chip {
  key: string;
  label: string;
  href: string;
}

export function ActiveFilterChips({ params }: { params: CatalogQueryParams }) {
  const patchHref = (patch: Partial<CatalogQueryParams>) =>
    buildCatalogHref(params, { ...patch, page: 1 });

  const chips: Chip[] = [];

  if (params.keyword) {
    chips.push({
      key: "keyword",
      label: `Từ khóa: "${params.keyword}"`,
      href: patchHref({ keyword: undefined }),
    });
  }
  if (params.categorySlug) {
    chips.push({
      key: "category",
      label: `Gian hàng: ${params.categorySlug}`,
      href: patchHref({ categorySlug: undefined }),
    });
  }
  if (params.brandSlug) {
    chips.push({
      key: "brand",
      label: `Thương hiệu: ${params.brandSlug}`,
      href: patchHref({ brandSlug: undefined }),
    });
  }
  if (params.collectionSlug) {
    chips.push({
      key: "collection",
      label: `Tuyển chọn: ${params.collectionSlug}`,
      href: patchHref({ collectionSlug: undefined }),
    });
  }
  if (params.hasPromotion) {
    chips.push({
      key: "promo",
      label: "Đang giảm giá",
      href: patchHref({ hasPromotion: undefined }),
    });
  }
  if (params.promotionId !== undefined) {
    chips.push({
      key: "promoId",
      label: `Chương trình #${params.promotionId}`,
      href: patchHref({ promotionId: undefined }),
    });
  }
  if (params.feed) {
    const feedLabels: Record<string, string> = {
      fresh_batch: "Lô tươi mới nhập (FEFO)",
      fefo_clearance: "Xả kệ cận hạn FEFO",
      best_selling: "Bán chạy nhất",
    };
    chips.push({
      key: "feed",
      label: feedLabels[params.feed] ?? params.feed,
      href: patchHref({ feed: undefined }),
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
      href: patchHref({ minPrice: undefined, maxPrice: undefined }),
    });
  }

  const attrsMap = parseAttrsParam(params.attrs);
  for (const [slug, values] of Object.entries(attrsMap)) {
    for (const val of values) {
      const nextValues = values.filter((v) => v !== val);
      const nextMap = { ...attrsMap, [slug]: nextValues };
      chips.push({
        key: `attr-${slug}-${val}`,
        label: `${slug}: ${val}`,
        href: patchHref({ attrs: serializeAttrsParam(nextMap) }),
      });
    }
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-[#cfe5dc]"
        >
          <span>{chip.label}</span>
          <X size={12} weight="bold" />
        </Link>
      ))}
      <Link
        href="/catalog"
        scroll={false}
        className="px-1 text-xs font-semibold text-fg-muted hover:text-primary hover:underline"
      >
        Xóa tất cả
      </Link>
    </div>
  );
}
