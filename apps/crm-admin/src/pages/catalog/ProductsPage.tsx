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
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge, ChipList } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";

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
            key: "productId",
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
            key: "name",
            placeholder: "Tìm tên sản phẩm...",
          },
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            {row.original.thumbnailUrl ? (
              <img
                src={resolveAssetUrl(row.original.thumbnailUrl)}
                alt={row.original.name}
                className="h-9 w-9 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-foreground-subtle">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {row.original.name}
              </div>
              <div className="text-xs text-foreground-subtle">
                {row.original.brandName || "Chưa gán hãng"} ·{" "}
                {row.original.skuCount} SKU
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
            key: "brandIds",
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
            key: "categoryIds",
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
            minKey: "minPrice",
            maxKey: "maxPrice",
            minPlaceholder: "Từ ₫",
            maxPlaceholder: "Đến ₫",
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
            key: "statuses",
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
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              asChild
              onClick={(e) => e.stopPropagation()}
            >
              <Link to={`/catalog/products/${row.original.productId}`}>
                Chi tiết
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [brandOptions, categoryOptions],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        title="Danh sách sản phẩm"
        description="Quản lý danh mục sản phẩm, biến thể SKU và thư viện ảnh."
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

      <DataView.Root
        fillHeight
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
        viewStorageKey="crm_admin_products_view"
      >
        <DataView.Toolbar searchPlaceholder="Tìm kiếm nhanh sản phẩm..." />
        <DataView.FilterChips />
        <DataView.Content<ProductListItemDto>
          cardGridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
          renderCardSkeleton={() => (
          <div className="overflow-hidden rounded-xl bg-surface-subtle">
            <Skeleton className="aspect-[3/4] w-full rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-3.5 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-4 w-1/2" />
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
            <div className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface-subtle transition-colors hover:bg-surface-hover">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-subtle">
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

              <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1 font-mono text-[11px] text-foreground-subtle">
                    <span>#{product.productId}</span>
                    <span>{product.skuCount} SKU</span>
                  </div>
                  <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-foreground">
                    {product.name}
                  </h3>
                  <p className="truncate text-[11px] text-foreground-muted">
                    {product.brandName || "Chưa gán hãng"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-1">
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
        <DataView.Pagination />
      </DataView.Root>
    </div>
  );
}
