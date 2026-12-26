import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Image as ImageIcon,
  Package,
  PencilSimple,
  Plus,
  Power,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { catalogApi, collectionsApi, type CollectionDto } from "../api";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatCurrency, resolveAssetUrl, slugify } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CollectionsSection() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Products.Create);
  const canEdit = hasPermission(PERMISSIONS.Products.Edit);
  const canDelete = hasPermission(PERMISSIONS.Products.Delete);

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
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CollectionDto | null>(null);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [coverImageUrl, setCoverImageUrl] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [uploadingCover, setUploadingCover] = React.useState(false);

  const [productsModalCol, setProductsModalCol] =
    React.useState<CollectionDto | null>(null);
  const [productSearch, setProductSearch] = React.useState("");
  const [debouncedProductSearch, setDebouncedProductSearch] = React.useState("");
  const [selectedProductIds, setSelectedProductIds] = React.useState<number[]>(
    [],
  );

  React.useEffect(() => {
    const t = window.setTimeout(
      () => setDebouncedProductSearch(productSearch.trim()),
      250,
    );
    return () => window.clearTimeout(t);
  }, [productSearch]);

  const rawActive = getParam("isActive");
  const isActiveFilter =
    rawActive === "true" ? true : rawActive === "false" ? false : undefined;

  const query = useQuery({
    queryKey: [
      "catalog",
      "collections",
      {
        page,
        pageSize,
        keyword: searchValue,
        name: getParam("name"),
        slug: getParam("slug"),
        isActive: rawActive,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      collectionsApi.list({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        name: getParam("name"),
        slug: getParam("slug"),
        isActive: isActiveFilter,
        sortBy,
        sortDir,
      }),
  });

  const assignedProductsQuery = useQuery({
    queryKey: ["catalog", "collection-products", productsModalCol?.id],
    queryFn: () =>
      catalogApi.listProducts({
        collectionId: productsModalCol!.id,
        page: 1,
        size: 100,
      }),
    enabled: Boolean(productsModalCol),
  });

  React.useEffect(() => {
    if (assignedProductsQuery.data?.items) {
      setSelectedProductIds(
        assignedProductsQuery.data.items.map((p) => p.productId),
      );
    }
  }, [assignedProductsQuery.data]);

  const catalogProductsQuery = useQuery({
    queryKey: ["catalog", "collection-picker-products", debouncedProductSearch],
    queryFn: () =>
      catalogApi.listProducts({
        keyword: debouncedProductSearch || undefined,
        page: 1,
        size: 50,
      }),
    enabled: Boolean(productsModalCol),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
        coverImageUrl: coverImageUrl.trim() || null,
        isActive,
      };
      if (editing) {
        await collectionsApi.update(editing.id, payload);
      } else {
        await collectionsApi.create(payload);
      }
    },
    onSuccess: () => {
      toast(
        editing ? "Đã cập nhật bộ sưu tập" : "Đã tạo bộ sưu tập mới",
        "success",
      );
      setDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "collections"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu bộ sưu tập thất bại",
        "error",
      ),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => collectionsApi.toggleStatus(id),
    onSuccess: () => {
      toast("Đã đổi trạng thái bộ sưu tập", "success");
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "collections"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Đổi trạng thái thất bại",
        "error",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => collectionsApi.delete(id),
    onSuccess: () => {
      toast("Đã xóa bộ sưu tập", "success");
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "collections"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Xóa bộ sưu tập thất bại",
        "error",
      ),
  });

  const saveProductsMutation = useMutation({
    mutationFn: () =>
      collectionsApi.updateProducts(productsModalCol!.id, selectedProductIds),
    onSuccess: () => {
      toast("Đã cập nhật sản phẩm trong bộ sưu tập", "success");
      setProductsModalCol(null);
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "collection-products"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật sản phẩm thất bại",
        "error",
      ),
  });

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const uploaded = await catalogApi.uploadTempImages([file]);
      if (uploaded[0]?.url) {
        setCoverImageUrl(uploaded[0].url);
        toast("Đã tải ảnh bìa lên", "success");
      }
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Tải ảnh lên thất bại",
        "error",
      );
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const toggleProductSelection = (productId: number) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const columns = React.useMemo<ColumnDef<CollectionDto, unknown>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-subtle">
            #{row.original.id}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Bộ sưu tập",
        meta: {
          filter: {
            type: "text",
            key: "name",
            placeholder: "Tìm tên bộ sưu tập...",
          },
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.coverImageUrl ? (
              <img
                src={resolveAssetUrl(row.original.coverImageUrl)}
                alt={row.original.name}
                className="h-9 w-9 shrink-0 rounded-lg object-cover bg-surface-subtle"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-foreground-subtle">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {row.original.name}
              </div>
              {row.original.description && (
                <div className="truncate max-w-xs text-xs text-foreground-subtle">
                  {row.original.description}
                </div>
              )}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "slug",
        header: "Slug",
        meta: {
          filter: {
            type: "text",
            key: "slug",
            placeholder: "Tìm slug...",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted">
            /{row.original.slug}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            key: "isActive",
            options: [
              { label: "Đang hiển thị", value: "true" },
              { label: "Tạm ẩn", value: "false" },
            ],
          },
        },
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge variant="success">Đang hiển thị</Badge>
          ) : (
            <Badge variant="neutral">Tạm ẩn</Badge>
          ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1.5">
            {canEdit && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setProductSearch("");
                    setProductsModalCol(row.original);
                  }}
                >
                  <Package className="h-3.5 w-3.5" aria-hidden="true" />
                  Gán SP
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleMutation.mutate(row.original.id)}
                  title={
                    row.original.isActive
                      ? "Tạm ẩn bộ sưu tập"
                      : "Hiển thị bộ sưu tập"
                  }
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(row.original);
                    setName(row.original.name);
                    setSlug(row.original.slug);
                    setDescription(row.original.description ?? "");
                    setCoverImageUrl(row.original.coverImageUrl ?? "");
                    setIsActive(row.original.isActive);
                    setDialogOpen(true);
                  }}
                >
                  <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                  Sửa
                </Button>
              </>
            )}
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => deleteMutation.mutate(row.original.id)}
              >
                <Trash className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canEdit, canDelete, toggleMutation, deleteMutation],
  );

  return (
    <>
      <DataView.Root
        data={query.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={query.data?.total ?? 0}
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
        isLoading={query.isLoading}
      >
        <DataView.Toolbar searchPlaceholder="Tìm bộ sưu tập...">
          {canCreate && (
            <Button
              variant="cta"
              size="sm"
              onClick={() => {
                setEditing(null);
                setName("");
                setSlug("");
                setDescription("");
                setCoverImageUrl("");
                setIsActive(true);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Thêm bộ sưu tập
            </Button>
          )}
        </DataView.Toolbar>
        <DataView.FilterChips />
        <DataView.Content />
        <DataView.Pagination />
      </DataView.Root>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          title={editing ? "Cập nhật bộ sưu tập" : "Thêm bộ sưu tập"}
          className="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              saveMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="col-name">Tên bộ sưu tập</Label>
              <Input
                id="col-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!editing) {
                    setSlug(slugify(val));
                  }
                }}
                placeholder="Ví dụ: Bộ sưu tập Thu Đông"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="col-slug">Slug URL</Label>
              <Input
                id="col-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="bo-suu-tap-thu-dong"
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="col-desc">Mô tả</Label>
              <textarea
                id="col-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả ngắn về bộ sưu tập..."
                className="w-full rounded-lg bg-surface-subtle px-3 py-2 text-sm text-foreground placeholder:text-foreground-subtle outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="col-cover">Ảnh bìa</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="col-cover"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="URL ảnh bìa hoặc tải lên"
                  className="text-xs"
                />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-hover">
                  <UploadSimple className="h-3.5 w-3.5" />
                  {uploadingCover ? "Đang tải..." : "Tải ảnh"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingCover}
                    onChange={(e) => void handleCoverUpload(e)}
                  />
                </label>
              </div>
              {coverImageUrl && (
                <img
                  src={resolveAssetUrl(coverImageUrl)}
                  alt="Xem trước ảnh bìa"
                  className="mt-1.5 h-24 w-full rounded-lg object-cover bg-surface-subtle"
                />
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-primary"
              />
              <span>Hiển thị trên Storefront</span>
            </label>

            <div className="mt-4 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Đang lưu..." : "Lưu bộ sưu tập"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(productsModalCol)}
        onOpenChange={(open) => {
          if (!open) setProductsModalCol(null);
        }}
      >
        <DialogContent
          title={`Gán sản phẩm: ${productsModalCol?.name ?? ""}`}
          description={`Đã chọn ${selectedProductIds.length} sản phẩm trong bộ sưu tập.`}
          className="max-w-lg"
        >
          <div className="space-y-3">
            <Input
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Tìm sản phẩm theo tên hoặc slug..."
            />

            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {catalogProductsQuery.isLoading ||
              assignedProductsQuery.isLoading ? (
                <div className="py-6 text-center text-xs text-foreground-subtle">
                  Đang tải danh sách sản phẩm...
                </div>
              ) : (catalogProductsQuery.data?.items ?? []).length === 0 ? (
                <div className="py-6 text-center text-xs text-foreground-subtle">
                  Không tìm thấy sản phẩm phù hợp.
                </div>
              ) : (
                (catalogProductsQuery.data?.items ?? []).map((p) => {
                  const checked = selectedProductIds.includes(p.productId);
                  return (
                    <label
                      key={p.productId}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-surface-subtle px-3 py-2 text-xs hover:bg-surface-hover"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProductSelection(p.productId)}
                          className="h-4 w-4 rounded accent-primary"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-foreground">
                            {p.name}
                          </div>
                          <div className="truncate font-mono text-[11px] text-foreground-subtle">
                            #{p.productId} · {p.slug}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-foreground-muted">
                        {formatCurrency(p.minPriceMinor)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setProductsModalCol(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={saveProductsMutation.isPending}
              onClick={() => saveProductsMutation.mutate()}
            >
              {saveProductsMutation.isPending
                ? "Đang lưu..."
                : `Lưu (${selectedProductIds.length} sản phẩm)`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
