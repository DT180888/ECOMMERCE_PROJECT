import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  PencilSimple,
  Plus,
  Star,
  Trash,
  TreeStructure,
} from "@phosphor-icons/react";
import { catalogApi, type CategoryDto, type CategoryTreeNodeDto } from "../api";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { resolveAssetUrl, slugify } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function flattenTree(
  nodes: CategoryTreeNodeDto[],
  depth = 0,
): Array<{ categoryId: number; name: string; depth: number }> {
  const out: Array<{ categoryId: number; name: string; depth: number }> = [];
  for (const n of nodes) {
    out.push({ categoryId: n.categoryId, name: n.name, depth });
    if (n.children.length > 0) {
      out.push(...flattenTree(n.children, depth + 1));
    }
  }
  return out;
}

export function CategoriesSection() {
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
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryDto | null>(null);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [parentId, setParentId] = React.useState<string>("");
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState<string>("");
  const [uploading, setUploading] = React.useState(false);

  const listQuery = useQuery({
    queryKey: [
      "catalog",
      "categories",
      {
        page,
        pageSize,
        keyword: searchValue,
        name: getParam("name"),
        isFeatured: getBoolParam("isFeatured"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      catalogApi.listCategories({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        name: getParam("name"),
        isFeatured: getBoolParam("isFeatured"),
        sortBy,
        sortDir,
      }),
  });

  const treeQuery = useQuery({
    queryKey: ["catalog", "categories-tree"],
    queryFn: () => catalogApi.getCategoryTree(),
  });

  const flatCategories = React.useMemo(
    () => flattenTree(treeQuery.data ?? []),
    [treeQuery.data],
  );

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setParentId("");
    setIsFeatured(false);
    setImageUrl("");
    setDialogOpen(true);
  };

  const openEdit = (cat: CategoryDto) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setParentId(cat.parentId ? String(cat.parentId) : "");
    setIsFeatured(cat.isFeatured);
    setImageUrl(cat.imageUrl ?? "");
    setDialogOpen(true);
  };

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["catalog", "categories"] });
    void queryClient.invalidateQueries({
      queryKey: ["catalog", "categories-tree"],
    });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        parentId: parentId ? Number(parentId) : null,
        isFeatured,
        imageUrl: imageUrl.trim() || null,
      };
      if (editing) {
        await catalogApi.updateCategory(editing.categoryId, payload);
        return;
      }
      await catalogApi.createCategory(payload);
    },
    onSuccess: () => {
      toast(editing ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới", "success");
      setDialogOpen(false);
      invalidate();
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu danh mục thất bại",
        "error",
      ),
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ id, next }: { id: number; next: boolean }) =>
      catalogApi.toggleCategoryFeatured(id, next),
    onSuccess: () => {
      toast("Đã cập nhật trạng thái nổi bật", "success");
      invalidate();
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Cập nhật thất bại", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => catalogApi.deleteCategory(id),
    onSuccess: () => {
      toast("Đã xóa danh mục", "success");
      invalidate();
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Xóa danh mục thất bại",
        "error",
      ),
  });

  const handleUploadImage = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await catalogApi.uploadTempImages([file]);
      if (uploaded[0]?.url) {
        setImageUrl(uploaded[0].url);
        toast("Đã tải ảnh lên tạm thời", "success");
      }
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Upload ảnh thất bại",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const columns = React.useMemo<ColumnDef<CategoryDto, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Danh mục",
        meta: {
          filter: {
            type: "text",
            key: "name",
            placeholder: "Tìm tên danh mục...",
          },
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            {row.original.imageUrl ? (
              <img
                src={resolveAssetUrl(row.original.imageUrl)}
                alt={row.original.name}
                className="h-8 w-8 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-foreground-subtle">
                <TreeStructure className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div>
              <div className="font-medium text-foreground">
                {row.original.name}
              </div>
              <div className="font-mono text-xs text-foreground-subtle">
                /{row.original.slug}
              </div>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "parentId",
        header: "Danh mục cha",
        cell: ({ row }) => {
          if (!row.original.parentId) {
            return <span className="text-xs text-foreground-subtle">Gốc</span>;
          }
          const parent = flatCategories.find(
            (c) => c.categoryId === row.original.parentId,
          );
          return (
            <span className="text-xs text-foreground-muted">
              {parent?.name ?? `#${row.original.parentId}`}
            </span>
          );
        },
      },
      {
        accessorKey: "productCount",
        header: "Sản phẩm",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.productCount}
          </span>
        ),
      },
      {
        accessorKey: "isFeatured",
        header: "Nổi bật",
        meta: {
          filter: {
            type: "select",
            key: "isFeatured",
            options: [
              { label: "Nổi bật", value: "true" },
              { label: "Thường", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Button
            variant={row.original.isFeatured ? "primary" : "outline"}
            size="sm"
            disabled={!canEdit || toggleFeaturedMutation.isPending}
            onClick={(e) => {
              e.stopPropagation();
              toggleFeaturedMutation.mutate({
                id: row.original.categoryId,
                next: !row.original.isFeatured,
              });
            }}
          >
            <Star
              className="h-3.5 w-3.5"
              weight={row.original.isFeatured ? "fill" : "regular"}
              aria-hidden="true"
            />
            {row.original.isFeatured ? "Nổi bật" : "Thường"}
          </Button>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1.5">
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  openEdit(row.original);
                }}
              >
                <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                Sửa
              </Button>
            )}
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate(row.original.categoryId);
                }}
              >
                <Trash className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [flatCategories, canEdit, canDelete, toggleFeaturedMutation, deleteMutation],
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <DataView.Root
          data={listQuery.data?.items ?? []}
          columns={columns}
          manualPagination
          page={page}
          pageSize={pageSize}
          total={listQuery.data?.total ?? 0}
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
          isLoading={listQuery.isLoading}
        >
          <DataView.Toolbar searchPlaceholder="Tìm tên hoặc slug danh mục...">
            {canCreate && (
              <Button variant="cta" size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                Thêm danh mục
              </Button>
            )}
          </DataView.Toolbar>
          <DataView.FilterChips />
          <DataView.Content />
          <DataView.Pagination />
        </DataView.Root>
      </div>

      <Card className="h-fit lg:col-span-4">
        <CardHeader>
          <CardTitle>Cây phân cấp danh mục</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          {flatCategories.length === 0 ? (
            <div className="rounded-xl bg-surface-subtle/60 py-8 text-center text-xs text-foreground-subtle">
              Chưa có danh mục.
            </div>
          ) : (
            flatCategories.map((node) => (
              <div
                key={node.categoryId}
                style={{ paddingLeft: `${node.depth * 16 + 10}px` }}
                className="flex items-center justify-between rounded-lg py-1.5 pr-2.5 transition-colors hover:bg-surface-subtle"
              >
                <span className="truncate text-foreground">{node.name}</span>
                <span className="font-mono text-xs text-foreground-subtle">
                  #{node.categoryId}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          title={editing ? "Chỉnh sửa danh mục" : "Tạo danh mục mới"}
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
              <Label>Tên danh mục</Label>
              <Input
                required
                value={name}
                onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!editing) setSlug(slugify(v));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Danh mục cha</Label>
              <Combobox
                portaled={false}
                allowClear
                value={parentId}
                onChange={(v) => setParentId(v)}
                placeholder="-- Danh mục gốc --"
                searchPlaceholder="Tìm danh mục cha..."
                options={flatCategories
                  .filter((c) => c.categoryId !== editing?.categoryId)
                  .map((c) => ({
                    value: String(c.categoryId),
                    label: `${"— ".repeat(c.depth)}${c.name}`,
                  }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Ảnh đại diện</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/uploads/..."
                />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
                  {uploading ? "Đang tải..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => void handleUploadImage(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <Checkbox
                checked={isFeatured}
                onCheckedChange={setIsFeatured}
              />
              Hiển thị nổi bật trên Storefront
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Đang lưu..." : "Lưu danh mục"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
