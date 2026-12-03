import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { catalogApi, type BrandDto } from "../api";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { formatDate, slugify } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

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

