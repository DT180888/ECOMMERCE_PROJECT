import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { catalogApi } from "@/features/catalog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CardListSkeleton } from "@/components/ui/skeleton";
import { marketingApi } from "../api";

export interface PromotionScopePickerProps {
  scope: number;
  categoryIds: number[];
  onCategoryIdsChange: (ids: number[]) => void;
  productIds: number[];
  onProductIdsChange: (ids: number[]) => void;
  collectionIds: number[];
  onCollectionIdsChange: (ids: number[]) => void;
  disabled?: boolean;
}

interface ScopeOption {
  id: number;
  name: string;
  sub?: string;
}

export function PromotionScopePicker({
  scope,
  categoryIds,
  onCategoryIdsChange,
  productIds,
  onProductIdsChange,
  collectionIds,
  onCollectionIdsChange,
  disabled = false,
}: PromotionScopePickerProps) {
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    setSearch("");
  }, [scope]);

  const categoriesQuery = useQuery({
    queryKey: ["catalog", "categories", "scope-picker"],
    queryFn: () => catalogApi.listCategories({ page: 1, size: 100 }),
    enabled: scope === 1,
  });

  const productsQuery = useQuery({
    queryKey: ["catalog", "products", "scope-picker"],
    queryFn: () => catalogApi.listProducts({ page: 1, size: 100 }),
    enabled: scope === 2,
  });

  const collectionsQuery = useQuery({
    queryKey: ["marketing", "collections", "scope-picker"],
    queryFn: () => marketingApi.listCollections({ page: 1, size: 100 }),
    enabled: scope === 3,
  });

  const options: ScopeOption[] = React.useMemo(() => {
    if (scope === 1) {
      return (categoriesQuery.data?.items ?? []).map((c) => ({
        id: c.categoryId,
        name: c.name,
        sub: `${c.productCount} SP`,
      }));
    }
    if (scope === 2) {
      return (productsQuery.data?.items ?? []).map((p) => ({
        id: p.productId,
        name: p.name,
        sub: p.brandName ?? p.slug,
      }));
    }
    if (scope === 3) {
      return (collectionsQuery.data?.items ?? []).map((col) => ({
        id: col.id,
        name: col.name,
        sub: col.slug,
      }));
    }
    return [];
  }, [
    scope,
    categoriesQuery.data,
    productsQuery.data,
    collectionsQuery.data,
  ]);

  if (scope === 0) return null;

  const isLoading =
    (scope === 1 && categoriesQuery.isLoading) ||
    (scope === 2 && productsQuery.isLoading) ||
    (scope === 3 && collectionsQuery.isLoading);

  const selectedIds =
    scope === 1 ? categoryIds : scope === 2 ? productIds : collectionIds;

  const setSelectedIds =
    scope === 1
      ? onCategoryIdsChange
      : scope === 2
        ? onProductIdsChange
        : onCollectionIdsChange;

  const selectedSet = new Set(selectedIds);
  const optionMap = new Map(options.map((o) => [o.id, o]));

  const toggleId = (id: number) => {
    if (disabled) return;
    if (selectedSet.has(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const kw = search.trim().toLowerCase();
  const filtered = kw
    ? options.filter(
        (o) =>
          o.name.toLowerCase().includes(kw) ||
          (o.sub?.toLowerCase().includes(kw) ?? false),
      )
    : options;

  const title =
    scope === 1
      ? "Danh mục áp dụng"
      : scope === 2
        ? "Sản phẩm áp dụng"
        : "Bộ sưu tập áp dụng";

  const placeholder =
    scope === 1
      ? "Tìm danh mục..."
      : scope === 2
        ? "Tìm sản phẩm..."
        : "Tìm bộ sưu tập...";

  return (
    <div className="space-y-2.5 rounded-xl bg-surface-subtle p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Label className="text-xs font-semibold">{title}</Label>
          <Badge variant={selectedIds.length > 0 ? "primary" : "neutral"}>
            Đã chọn {selectedIds.length}
          </Badge>
        </div>
        {!disabled && selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="cursor-pointer text-[11px] font-medium text-foreground-subtle hover:text-danger"
          >
            Bỏ chọn tất cả
          </button>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedIds.map((id) => {
            const opt = optionMap.get(id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-foreground shadow-card"
              >
                <span className="max-w-[160px] truncate">
                  {opt?.name ?? `#${id}`}
                </span>
                {!disabled && (
                  <button
                    type="button"
                    aria-label={`Bỏ chọn ${opt?.name ?? id}`}
                    onClick={() => toggleId(id)}
                    className="cursor-pointer rounded-full p-0.5 text-foreground-subtle hover:bg-surface-hover hover:text-danger"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}

      <div className="relative">
        <MagnifyingGlass
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-subtle"
          aria-hidden="true"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="h-8 pl-8 text-xs"
        />
      </div>

      {isLoading ? (
        <CardListSkeleton count={3} itemClassName="h-8" />
      ) : filtered.length === 0 ? (
        <div className="py-4 text-center text-xs text-foreground-subtle">
          Không tìm thấy dữ liệu phù hợp.
        </div>
      ) : (
        <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
          {filtered.map((opt) => {
            const checked = selectedSet.has(opt.id);
            return (
              <label
                key={opt.id}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                  disabled ? "opacity-60" : "cursor-pointer"
                } ${
                  checked
                    ? "bg-primary-soft text-primary-ink"
                    : "bg-surface hover:bg-surface-hover"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Checkbox
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={() => toggleId(opt.id)}
                  />
                  <span className="truncate font-medium text-foreground">
                    {opt.name}
                  </span>
                </div>
                {opt.sub && (
                  <span className="shrink-0 text-[11px] text-foreground-subtle">
                    {opt.sub}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
