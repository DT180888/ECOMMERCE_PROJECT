import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { http } from "@/lib/http";
import { catalogApi, type PagedResponse } from "@/features/catalog";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ActionTargetKind =
  | "all"
  | "category"
  | "product"
  | "collection"
  | "promotions"
  | "custom";

interface CollectionSummary {
  id: number;
  name: string;
  slug: string;
}

function detectActionTargetKind(url: string): ActionTargetKind {
  const trimmed = (url || "").trim();
  if (!trimmed || trimmed === "/catalog") return "all";
  if (trimmed === "/promotions") return "promotions";
  if (/^\/product\/.+-\d+$/i.test(trimmed)) return "product";
  if (trimmed.startsWith("/catalog?")) {
    const search = new URLSearchParams(trimmed.slice("/catalog?".length));
    if (search.get("categorySlug")) return "category";
    if (search.get("collectionSlug")) return "collection";
  }
  return "custom";
}

function extractSlugFromCatalogUrl(url: string, key: string): string {
  if (!url.startsWith("/catalog?")) return "";
  const search = new URLSearchParams(url.slice("/catalog?".length));
  return search.get(key) ?? "";
}

export interface BannerActionUrlPickerProps {
  value: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
}

export function BannerActionUrlPicker({
  value,
  onChange,
  disabled = false,
}: BannerActionUrlPickerProps) {
  const [kind, setKind] = React.useState<ActionTargetKind>(() =>
    detectActionTargetKind(value),
  );
  const [productSearch, setProductSearch] = React.useState("");

  React.useEffect(() => {
    setKind(detectActionTargetKind(value));
  }, [value]);

  const categoriesQuery = useQuery({
    queryKey: ["marketing", "picker-categories"],
    queryFn: () =>
      catalogApi.listCategories({
        page: 1,
        size: 100,
        sortBy: "name",
        sortDir: "asc",
      }),
    enabled: kind === "category",
    staleTime: 5 * 60 * 1000,
  });

  const collectionsQuery = useQuery({
    queryKey: ["marketing", "picker-collections"],
    queryFn: async () => {
      const res = await http.get<PagedResponse<CollectionSummary>>(
        "/api/v1/collections",
        { params: { page: 1, size: 50 } },
      );
      return res.data;
    },
    enabled: kind === "collection",
    staleTime: 5 * 60 * 1000,
  });

  const productsQuery = useQuery({
    queryKey: ["marketing", "picker-products", productSearch],
    queryFn: () =>
      catalogApi.listProducts({
        keyword: productSearch.trim() || undefined,
        page: 1,
        size: 25,
      }),
    enabled: kind === "product",
    staleTime: 60 * 1000,
  });

  const categoryOptions = React.useMemo<ComboboxOption[]>(() => {
    return (categoriesQuery.data?.items ?? []).map((c) => ({
      value: `/catalog?categorySlug=${encodeURIComponent(c.slug)}`,
      label: c.name,
      description: `/${c.slug}`,
    }));
  }, [categoriesQuery.data?.items]);

  const collectionOptions = React.useMemo<ComboboxOption[]>(() => {
    return (collectionsQuery.data?.items ?? []).map((col) => ({
      value: `/catalog?collectionSlug=${encodeURIComponent(col.slug)}`,
      label: col.name,
      description: `/${col.slug}`,
    }));
  }, [collectionsQuery.data?.items]);

  const productOptions = React.useMemo<ComboboxOption[]>(() => {
    return (productsQuery.data?.items ?? []).map((p) => ({
      value: `/product/${p.slug}-${p.productId}`,
      label: p.name,
      description: p.brandName
        ? `${p.brandName} · #${p.productId}`
        : `#${p.productId}`,
    }));
  }, [productsQuery.data?.items]);

  const handleKindChange = (nextKind: ActionTargetKind) => {
    setKind(nextKind);
    if (nextKind === "all") {
      onChange("/catalog");
      return;
    }
    if (nextKind === "promotions") {
      onChange("/promotions");
      return;
    }
    if (nextKind === "custom" && !value) {
      onChange("/catalog");
    }
  };

  const selectedCategorySlug = extractSlugFromCatalogUrl(value, "categorySlug");
  const selectedCollectionSlug = extractSlugFromCatalogUrl(
    value,
    "collectionSlug",
  );

  return (
    <div className="space-y-2.5">
      <Select
        value={kind}
        disabled={disabled}
        onValueChange={(v) => handleKindChange(v as ActionTargetKind)}
      >
        <SelectTrigger aria-label="Loại đích đến">
          <SelectValue placeholder="Chọn loại đích đến" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tất cả sản phẩm (/catalog)</SelectItem>
          <SelectItem value="category">Danh mục sản phẩm</SelectItem>
          <SelectItem value="product">Sản phẩm cụ thể</SelectItem>
          <SelectItem value="collection">Bộ sưu tập</SelectItem>
          <SelectItem value="promotions">Trang Ưu đãi &amp; Voucher</SelectItem>
          <SelectItem value="custom">Đường dẫn tùy chỉnh</SelectItem>
        </SelectContent>
      </Select>

      {kind === "category" && (
        <Combobox
          value={value}
          onChange={(next) => onChange(next || "/catalog")}
          options={categoryOptions}
          selectedLabel={
            categoryOptions.find((o) => o.value === value)?.label ||
            selectedCategorySlug ||
            undefined
          }
          isLoading={categoriesQuery.isLoading}
          disabled={disabled}
          placeholder="Chọn danh mục..."
          searchPlaceholder="Tìm tên danh mục..."
          emptyMessage="Không tìm thấy danh mục."
        />
      )}

      {kind === "product" && (
        <Combobox
          value={value}
          onChange={(next) => onChange(next || "/catalog")}
          options={productOptions}
          selectedLabel={
            productOptions.find((o) => o.value === value)?.label ||
            (value.startsWith("/product/")
              ? value.replace("/product/", "")
              : undefined)
          }
          searchValue={productSearch}
          onSearchChange={setProductSearch}
          isLoading={productsQuery.isLoading}
          disabled={disabled}
          placeholder="Tìm & chọn sản phẩm..."
          searchPlaceholder="Nhập tên sản phẩm để tìm..."
          emptyMessage="Không tìm thấy sản phẩm phù hợp."
        />
      )}

      {kind === "collection" && (
        <Combobox
          value={value}
          onChange={(next) => onChange(next || "/catalog")}
          options={collectionOptions}
          selectedLabel={
            collectionOptions.find((o) => o.value === value)?.label ||
            selectedCollectionSlug ||
            undefined
          }
          isLoading={collectionsQuery.isLoading}
          disabled={disabled}
          placeholder="Chọn bộ sưu tập..."
          searchPlaceholder="Tìm bộ sưu tập..."
          emptyMessage="Chưa có bộ sưu tập nào."
        />
      )}

      {kind === "custom" && (
        <Input
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/catalog?hasPromotion=true"
        />
      )}

      <p className="font-mono text-[11px] text-foreground-subtle">
        Đích đến: {value || "/catalog"}
      </p>
    </div>
  );
}
