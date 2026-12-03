import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Image as ImageIcon, Plus } from "@phosphor-icons/react";
import {
  catalogApi,
  PRODUCT_STATUS_META,
  type ProductListItemDto,
} from "@/features/catalog";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency, resolveAssetUrl } from "@/lib/format";
import { Badge, ChipList } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function ProductsPage() {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Products.Create);

  const {
    page,
    pageSize,
    sortBy,
    sortDir,
    sorting,
    viewMode,
    onViewModeChange,
    searchValue,
    setSearchValue,
    filterValues,
    setFilters,
    resetFilters,
    onPageChange,
    onPageSizeChange,
    onSortingChange,
    getParam,
    getNumberParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
  });

  const brandsQuery = useQuery({
    queryKey: ["catalog", "brands-all"],
    queryFn: () => catalogApi.listBrands({ page: 1, size: 100 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ["catalog", "categories-all"],
    queryFn: () => catalogApi.listCategories({ page: 1, size: 100 }),
  });

  const productsQuery = useQuery({
    queryKey: [
      "catalog",
      "products",
      {
        page,
        pageSize,
        keyword: searchValue,
        productId: getParam("productId"),
        name: getParam("name"),
        brandIds: getParam("brandIds"),
        categoryIds: getParam("categoryIds"),
        statuses: getParam("statuses"),
        minPrice: getNumberParam("minPrice"),
        maxPrice: getNumberParam("maxPrice"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      catalogApi.listProducts({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        productId: getNumberParam("productId"),
        name: getParam("name"),
        brandIds: getParam("brandIds"),
        categoryIds: getParam("categoryIds"),
        statuses: getParam("statuses"),
        minPrice: getNumberParam("minPrice"),
        maxPrice: getNumberParam("maxPrice"),
        sortBy,
        sortDir,
      }),
  });

  const brandOptions = React.useMemo(
    () =>
      (brandsQuery.data?.items ?? []).map((b) => ({
        label: b.name,
        value: String(b.brandId),
      })),
    [brandsQuery.data?.items],
  );

  const categoryOptions = React.useMemo(
    () =>
      (categoriesQuery.data?.items ?? []).map((c) => ({
        label: c.name,
        value: String(c.categoryId),
      })),
    [categoriesQuery.data?.items],
  );

  const columns = React.useMemo<ColumnDef<ProductListItemDto, unknown>[]>(
    () => [
      {
        accessorKey: "productId",
        header: "ID",
        meta: {
          filter: {
            type: "text",
            paramKey: "productId",
            label: "Mã sản phẩm",
            placeholder: "VD: 102",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-subtle">
            #{row.original.productId}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Sản phẩm",
        meta: {
          filter: {
            type: "text",
            paramKey: "name",
            label: "Tên sản phẩm",
          },
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            {row.original.thumbnailUrl ? (
              <img
                src={resolveAssetUrl(row.original.thumbnailUrl)}
                alt={row.original.name}
                className="h-9 w-9 shrink-0 rounded-sm border border-border object-cover"
              />
            ) : (
              <span className="h-9 w-9 shrink-0 rounded-sm border border-border bg-surface-subtle" />
            )}
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {row.original.name}
              </div>
              <div className="text-xs text-foreground-subtle">
                {row.original.brandName || "Chưa gán hãng"} · {row.original.skuCount} SKU
              </div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "brandName",
        header: "Thương hiệu",
        meta: {
          filter: {
            type: "multi-select",
            paramKey: "brandIds",
            label: "Thương hiệu",
            options: brandOptions,
          },
        },
        cell: ({ row }) => (
          <span className="text-xs text-foreground-muted">
            {row.original.brandName || "—"}
          </span>
        ),
      },
      {
        id: "categories",
        header: "Danh mục",
        enableSorting: false,
        meta: {
          filter: {
            type: "multi-select",
            paramKey: "categoryIds",
            label: "Danh mục",
            options: categoryOptions,
          },
        },
        cell: ({ row }) => (
          <ChipList
            items={(row.original.categories ?? []).map((c) => c.name)}
            maxVisible={2}
          />
        ),
      },
      {
        accessorKey: "minPriceMinor",
        header: "Khoảng giá",
        meta: {
          filter: {
            type: "number-range",
            minParamKey: "minPrice",
            maxParamKey: "maxPrice",
            label: "Khoảng giá",
            unit: "₫",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {row.original.minPriceMinor === row.original.maxPriceMinor
              ? formatCurrency(row.original.minPriceMinor)
              : `${formatCurrency(row.original.minPriceMinor)} – ${formatCurrency(row.original.maxPriceMinor)}`}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "multi-select",
            paramKey: "statuses",
            label: "Trạng thái",
            options: [
              { label: "Đang bán", value: "1" },
              { label: "Bản nháp", value: "0" },
              { label: "Tạm ẩn", value: "2" },
            ],
          },
        },
        cell: ({ row }) => {
          const meta =
            PRODUCT_STATUS_META[row.original.status] ?? PRODUCT_STATUS_META[0];
          return (
            <Badge dot variant={meta.tone}>
              {meta.label}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "Thao tác",
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            asChild
            onClick={(e) => e.stopPropagation()}
          >
            <Link to={`/catalog/products/${row.original.productId}`}>
              Chi tiết / Sửa
            </Link>
          </Button>
        ),
      },
    ],
    [brandOptions, categoryOptions],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Danh sách sản phẩm"
        description="Quản lý danh mục sản phẩm, biến thể SKU và hình ảnh trực tiếp từ ECommerce_BE."
        actions={
          canCreate ? (
            <Button
              variant="cta"
              onClick={() => navigate("/catalog/products/new")}
            >
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Thêm sản phẩm
            </Button>
          ) : undefined
        }
      />

      <DataView
        data={productsQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={productsQuery.data?.total ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        manualSorting
        sorting={sorting}
        onSortingChange={onSortingChange}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterValues={filterValues}
        onFilterChange={setFilters}
        onResetFilters={resetFilters}
        isLoading={productsQuery.isLoading}
        searchPlaceholder="Tìm kiếm nhanh sản phẩm..."
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        cardGridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
        renderCardSkeleton={() => (
          <div className="overflow-hidden rounded-lg border border-border bg-surface animate-pulse">
            <div className="aspect-[3/4] w-full bg-surface-subtle" />
            <div className="space-y-1.5 p-2.5">
              <div className="flex items-center justify-between">
                <div className="h-3 w-10 rounded bg-surface-subtle" />
                <div className="h-3 w-12 rounded bg-surface-subtle" />
              </div>
              <div className="h-3.5 w-4/5 rounded bg-surface-subtle" />
              <div className="h-2.5 w-3/5 rounded bg-surface-subtle" />
              <div className="h-2.5 w-1/2 rounded bg-surface-subtle" />
              <div className="mt-1.5 flex items-center justify-between border-t border-border-subtle pt-2">
                <div className="h-4 w-14 rounded bg-surface-subtle" />
                <div className="h-4 w-16 rounded bg-surface-subtle" />
              </div>
            </div>
          </div>
        )}
        renderCard={(product) => {
          const meta =
            PRODUCT_STATUS_META[product.status] ?? PRODUCT_STATUS_META[0];
          const priceLabel =
            product.minPriceMinor === product.maxPriceMinor
              ? formatCurrency(product.minPriceMinor)
              : `${formatCurrency(product.minPriceMinor)} – ${formatCurrency(product.maxPriceMinor)}`;

          return (
            <div className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-strong">
              <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-border-subtle bg-surface-subtle">
                {product.thumbnailUrl ? (
                  <img
                    src={resolveAssetUrl(product.thumbnailUrl)}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-foreground-subtle">
                    <ImageIcon className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}

                <div className="absolute right-2 top-2">
                  <Badge dot variant={meta.tone}>
                    {meta.label}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1 font-mono text-[11px] text-foreground-subtle">
                    <span>#{product.productId}</span>
                    <span>{product.skuCount} SKU</span>
                  </div>
                  <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-foreground">
                    {product.name}
                  </h3>
                  <p className="truncate font-mono text-[10px] text-foreground-subtle">
                    /{product.slug}
                  </p>
                  <p className="truncate text-[11px] text-foreground-muted">
                    {product.brandName || "Chưa gán hãng"}
                  </p>
                  {product.description && (
                    <p className="line-clamp-1 text-[11px] text-foreground-subtle">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1.5 border-t border-border-subtle pt-2">
                  <ChipList
                    items={(product.categories ?? []).map((c) => c.name)}
                    maxVisible={1}
                  />
                  <span className="shrink-0 font-mono text-xs font-semibold text-foreground tabular-nums">
                    {priceLabel}
                  </span>
                </div>
              </div>
            </div>
          );
        }}
        onRowClick={(row) => navigate(`/catalog/products/${row.productId}`)}
      />
    </div>
  );
}
