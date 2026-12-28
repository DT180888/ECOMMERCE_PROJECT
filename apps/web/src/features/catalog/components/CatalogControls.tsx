"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { cn } from "@/lib/cn";
import {
  buildCatalogSearchParams,
  CATALOG_SORT_OPTIONS,
} from "../filter-params";
import type {
  BrandDto,
  CatalogQueryParams,
  CategoryTreeNode,
  FilterAttributeDto,
} from "../types";
import { FilterSidebar } from "./FilterSidebar";

export function CatalogControls({
  params,
  total,
  categoryTree,
  brands,
  attributes,
  activeFilterCount,
}: {
  params: CatalogQueryParams;
  total: number;
  categoryTree: CategoryTreeNode[];
  brands: BrandDto[];
  attributes: FilterAttributeDto[];
  activeFilterCount: number;
}) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const changeSort = (sortBy: string) => {
    const qs = buildCatalogSearchParams({
      ...params,
      sortBy,
      page: 1,
    }).toString();
    router.push(qs ? `/catalog?${qs}` : "/catalog");
  };

  const currentSort = params.sortBy || "created_desc";

  return (
    <>
      {/* Desktop Pill Sort Ledger */}
      <div className="hidden items-center justify-between gap-4 border-b border-border pb-3.5 md:flex">
        <p className="text-xs text-fg-muted">
          Tìm thấy{" "}
          <strong className="tabular-nums font-bold text-fg">{total}</strong>{" "}
          mặt hàng trên kệ
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATALOG_SORT_OPTIONS.map((opt) => {
            const active = currentSort === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => changeSort(opt.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-shell font-semibold text-shell-fg"
                    : "bg-surface-subtle text-fg-muted hover:bg-surface-hover hover:text-fg",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Sticky Sort & Filter Bar */}
      <div className="sticky top-[56px] z-30 -mx-4 flex items-center justify-between gap-2 border-b border-border bg-bg px-4 py-2.5 md:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {CATALOG_SORT_OPTIONS.slice(0, 3).map((opt) => {
            const active = currentSort === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => changeSort(opt.value)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-shell font-semibold text-shell-fg"
                    : "bg-surface-subtle text-fg-muted",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerTrigger asChild>
            <button
              type="button"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-subtle px-3.5 py-1.5 text-xs font-semibold text-fg"
            >
              <SlidersHorizontal size={14} weight="bold" />
              <span>Bộ lọc</span>
              {activeFilterCount > 0 && (
                <span className="tabular-nums rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </DrawerTrigger>
          <DrawerContent title="Bộ lọc kệ hàng">
            <FilterSidebar
              params={params}
              categoryTree={categoryTree}
              brands={brands}
              attributes={attributes}
              onApplied={() => setDrawerOpen(false)}
            />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
