import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilSimple, Plus, Star, Trash, TreeStructure } from "@phosphor-icons/react";
import {
  ATTRIBUTE_DATA_TYPES,
  catalogApi,
  type AttributeDto,
  type BrandDto,
  type CategoryDto,
  type CategoryTreeNodeDto,
} from "@/services/catalogApi";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { formatDate, resolveAssetUrl, slugify } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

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
    void queryClient.invalidateQueries({ queryKey: ["catalog", "categories-tree"] });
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
      toast(editing ? "Đã cập nhật danh mục" : "Đã tạo danh mục mới");
      setDialogOpen(false);
      invalidate();
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lưu danh mục thất bại", "error"),
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ id, next }: { id: number; next: boolean }) =>
      catalogApi.toggleCategoryFeatured(id, next),
    onSuccess: () => {
      toast("Đã cập nhật trạng thái nổi bật");
      invalidate();
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Cập nhật thất bại", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => catalogApi.deleteCategory(id),
    onSuccess: () => {
      toast("Đã xóa danh mục");
      invalidate();
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa danh mục thất bại", "error"),
  });

  const handleUploadImage = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await catalogApi.uploadTempImages([file]);
      if (uploaded[0]?.url) {
        setImageUrl(uploaded[0].url);
        toast("Đã tải ảnh lên tạm thời");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload ảnh thất bại", "error");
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
            paramKey: "name",
            label: "Tên danh mục",
          },
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            {row.original.imageUrl ? (
              <img
                src={resolveAssetUrl(row.original.imageUrl)}
                alt={row.original.name}
                className="h-8 w-8 rounded-sm border border-border object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface-subtle text-foreground-subtle">
                <TreeStructure className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div>
              <div className="font-medium text-foreground">{row.original.name}</div>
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
          <span className="font-mono tabular-nums">{row.original.productCount}</span>
        ),
      },
      {
        accessorKey: "isFeatured",
        header: "Nổi bật",
        meta: {
          filter: {
            type: "select",
            paramKey: "isFeatured",
            label: "Nổi bật",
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
        header: "Thao tác",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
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
        <DataTable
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
          searchPlaceholder="Tìm tên hoặc slug danh mục..."
          toolbarActions={
            canCreate ? (
              <Button variant="cta" size="md" onClick={openCreate}>
                <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                Thêm danh mục
              </Button>
            ) : undefined
          }
        />
      </div>

      <Card className="lg:col-span-4 h-fit">
        <CardHeader>
          <CardTitle>Cây phân cấp danh mục</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-sm">
          {flatCategories.length === 0 ? (
            <div className="py-6 text-center text-xs text-foreground-subtle">
              Chưa có danh mục.
            </div>
          ) : (
            flatCategories.map((node) => (
              <div
                key={node.categoryId}
                style={{ paddingLeft: `${node.depth * 16 + 8}px` }}
                className="flex items-center justify-between rounded-sm py-1.5 pr-2 hover:bg-surface-hover"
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
        <DialogContent title={editing ? "Chỉnh sửa danh mục" : "Tạo danh mục mới"}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              saveMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-xs font-medium">Tên danh mục</label>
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
            <div>
              <label className="mb-1 block text-xs font-medium">Slug</label>
              <Input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Danh mục cha</label>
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
            <div>
              <label className="mb-1 block text-xs font-medium">Ảnh đại diện</label>
              <div className="flex items-center gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/uploads/..."
                />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-md border border-border-strong bg-surface px-3 text-xs font-medium hover:bg-surface-hover">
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
            <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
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

export function BrandsSection() {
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
  const [editing, setEditing] = React.useState<BrandDto | null>(null);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");

  const query = useQuery({
    queryKey: [
      "catalog",
      "brands",
      {
        page,
        pageSize,
        keyword: searchValue,
        name: getParam("name"),
        slug: getParam("slug"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      catalogApi.listBrands({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        name: getParam("name"),
        slug: getParam("slug"),
        sortBy,
        sortDir,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
      };
      if (editing) {
        await catalogApi.updateBrand(editing.brandId, payload);
      } else {
        await catalogApi.createBrand(payload);
      }
    },
    onSuccess: () => {
      toast(editing ? "Đã cập nhật thương hiệu" : "Đã thêm thương hiệu");
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["catalog", "brands"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lưu thương hiệu thất bại", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => catalogApi.deleteBrand(id),
    onSuccess: () => {
      toast("Đã xóa thương hiệu");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "brands"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa thương hiệu thất bại", "error"),
  });

  const columns = React.useMemo<ColumnDef<BrandDto, unknown>[]>(
    () => [
      {
        accessorKey: "brandId",
        header: "ID",
        cell: ({ row }) => <span className="font-mono text-xs">#{row.original.brandId}</span>,
      },
      {
        accessorKey: "name",
        header: "Tên thương hiệu",
        meta: {
          filter: {
            type: "text",
            paramKey: "name",
            label: "Tên thương hiệu",
          },
        },
      },
      {
        accessorKey: "slug",
        header: "Slug",
        meta: {
          filter: {
            type: "text",
            paramKey: "slug",
            label: "Slug",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted">/{row.original.slug}</span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(row.original);
                  setName(row.original.name);
                  setSlug(row.original.slug);
                  setDialogOpen(true);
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
                onClick={() => deleteMutation.mutate(row.original.brandId)}
              >
                <Trash className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canEdit, canDelete, deleteMutation],
  );

  return (
    <>
      <DataTable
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
        searchPlaceholder="Tìm thương hiệu..."
        toolbarActions={
          canCreate ? (
            <Button
              variant="cta"
              onClick={() => {
                setEditing(null);
                setName("");
                setSlug("");
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Thêm thương hiệu
            </Button>
          ) : undefined
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Sửa thương hiệu" : "Thêm thương hiệu"}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              saveMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-xs font-medium">Tên thương hiệu</label>
              <Input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Slug</label>
              <Input required value={slug} onChange={(e) => setSlug(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={saveMutation.isPending}>
                Lưu
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AttributesSection() {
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
    getNumberParam,
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AttributeDto | null>(null);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [dataType, setDataType] = React.useState("0");
  const [unit, setUnit] = React.useState("");
  const [isFilterable, setIsFilterable] = React.useState(true);
  const [isVariant, setIsVariant] = React.useState(true);

  const query = useQuery({
    queryKey: [
      "catalog",
      "attributes",
      {
        page,
        pageSize,
        keyword: searchValue,
        name: getParam("name"),
        dataType: getNumberParam("dataType"),
        isVariant: getBoolParam("isVariant"),
        isFilterable: getBoolParam("isFilterable"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      catalogApi.listAttributes({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        name: getParam("name"),
        dataType: getNumberParam("dataType"),
        isVariant: getBoolParam("isVariant"),
        isFilterable: getBoolParam("isFilterable"),
        sortBy,
        sortDir,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        dataType: Number(dataType),
        unit: unit.trim() || null,
        isFilterable,
        isVariant,
      };
      if (editing) {
        await catalogApi.updateAttribute(editing.attributeId, payload);
      } else {
        await catalogApi.createAttribute(payload);
      }
    },
    onSuccess: () => {
      toast(editing ? "Đã cập nhật thuộc tính" : "Đã tạo thuộc tính");
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["catalog", "attributes"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lưu thuộc tính thất bại", "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => catalogApi.deleteAttribute(id),
    onSuccess: () => {
      toast("Đã xóa thuộc tính");
      void queryClient.invalidateQueries({ queryKey: ["catalog", "attributes"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Xóa thuộc tính thất bại", "error"),
  });

  const columns = React.useMemo<ColumnDef<AttributeDto, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Thuộc tính",
        meta: {
          filter: {
            type: "text",
            paramKey: "name",
            label: "Tên thuộc tính",
          },
        },
      },
      {
        accessorKey: "slug",
        header: "Slug",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.slug}</span>,
      },
      {
        accessorKey: "dataType",
        header: "Kiểu dữ liệu",
        meta: {
          filter: {
            type: "select",
            paramKey: "dataType",
            label: "Kiểu dữ liệu",
            options: ATTRIBUTE_DATA_TYPES.map((t) => ({
              label: t.label,
              value: String(t.value),
            })),
          },
        },
        cell: ({ row }) => (
          <Badge variant="neutral">
            {ATTRIBUTE_DATA_TYPES.find((d) => d.value === row.original.dataType)?.label ??
              row.original.dataType}
          </Badge>
        ),
      },
      {
        accessorKey: "isVariant",
        header: "Phân loại",
        meta: {
          filter: {
            type: "select",
            paramKey: "isVariant",
            label: "Loại biến thể",
            options: [
              { label: "Biến thể SKU", value: "true" },
              { label: "Thuộc tính thường", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.isVariant && <Badge variant="primary">Biến thể SKU</Badge>}
            {row.original.isFilterable && <Badge variant="info">Lọc tìm kiếm</Badge>}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(row.original);
                  setName(row.original.name);
                  setSlug(row.original.slug);
                  setDataType(String(row.original.dataType));
                  setUnit(row.original.unit ?? "");
                  setIsFilterable(row.original.isFilterable);
                  setIsVariant(row.original.isVariant);
                  setDialogOpen(true);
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
                onClick={() => deleteMutation.mutate(row.original.attributeId)}
              >
                <Trash className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canEdit, canDelete, deleteMutation],
  );

  return (
    <>
      <DataTable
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
        searchPlaceholder="Tìm thuộc tính (Màu sắc, Kích cỡ...)"
        toolbarActions={
          canCreate ? (
            <Button
              variant="cta"
              onClick={() => {
                setEditing(null);
                setName("");
                setSlug("");
                setDataType("0");
                setUnit("");
                setIsFilterable(true);
                setIsVariant(true);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Thêm thuộc tính
            </Button>
          ) : undefined
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Sửa thuộc tính" : "Thêm thuộc tính"}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              saveMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Tên thuộc tính</label>
                <Input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editing) setSlug(slugify(e.target.value));
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Slug</label>
                <Input required value={slug} onChange={(e) => setSlug(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Kiểu dữ liệu</label>
                <Select value={dataType} onValueChange={setDataType}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ATTRIBUTE_DATA_TYPES.map((t) => (
                      <SelectItem key={t.value} value={String(t.value)}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Đơn vị (tùy chọn)</label>
                <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="cm, g..." />
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={isVariant}
                  onCheckedChange={setIsVariant}
                />
                Dùng làm biến thể SKU
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={isFilterable}
                  onCheckedChange={setIsFilterable}
                />
                Cho phép lọc
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={saveMutation.isPending}>
                Lưu
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
