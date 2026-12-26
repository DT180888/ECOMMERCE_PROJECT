import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { ATTRIBUTE_DATA_TYPES, catalogApi, type AttributeDto } from "../api";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { slugify } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
      toast(editing ? "Đã cập nhật thuộc tính" : "Đã tạo thuộc tính", "success");
      setDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "attributes"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu thuộc tính thất bại",
        "error",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => catalogApi.deleteAttribute(id),
    onSuccess: () => {
      toast("Đã xóa thuộc tính", "success");
      void queryClient.invalidateQueries({
        queryKey: ["catalog", "attributes"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Xóa thuộc tính thất bại",
        "error",
      ),
  });

  const columns = React.useMemo<ColumnDef<AttributeDto, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Thuộc tính",
        meta: {
          filter: {
            type: "text",
            key: "name",
            placeholder: "Tìm tên thuộc tính...",
          },
        },
      },
      {
        accessorKey: "slug",
        header: "Slug",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.slug}</span>
        ),
      },
      {
        accessorKey: "dataType",
        header: "Kiểu dữ liệu",
        meta: {
          filter: {
            type: "select",
            key: "dataType",
            options: ATTRIBUTE_DATA_TYPES.map((t) => ({
              label: t.label,
              value: String(t.value),
            })),
          },
        },
        cell: ({ row }) => (
          <Badge variant="neutral">
            {ATTRIBUTE_DATA_TYPES.find((d) => d.value === row.original.dataType)
              ?.label ?? row.original.dataType}
          </Badge>
        ),
      },
      {
        accessorKey: "isVariant",
        header: "Phân loại",
        meta: {
          filter: {
            type: "select",
            key: "isVariant",
            options: [
              { label: "Biến thể SKU", value: "true" },
              { label: "Thuộc tính thường", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.isVariant && (
              <Badge variant="primary">Biến thể SKU</Badge>
            )}
            {row.original.isFilterable && (
              <Badge variant="info">Lọc tìm kiếm</Badge>
            )}
          </div>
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
        <DataView.Toolbar searchPlaceholder="Tìm thuộc tính (Màu sắc, Kích cỡ...)">
          {canCreate && (
            <Button
              variant="cta"
              size="sm"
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
          )}
        </DataView.Toolbar>
        <DataView.FilterChips />
        <DataView.Content />
        <DataView.Pagination />
      </DataView.Root>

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
              <div className="space-y-1.5">
                <Label>Tên thuộc tính</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editing) setSlug(slugify(e.target.value));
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
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kiểu dữ liệu</Label>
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
              <div className="space-y-1.5">
                <Label>Đơn vị (tùy chọn)</Label>
                <Input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="cm, g..."
                />
              </div>
            </div>
            <div className="flex items-center gap-4 pt-1 text-xs font-medium">
              <label className="flex cursor-pointer items-center gap-2">
                <Checkbox
                  checked={isVariant}
                  onCheckedChange={setIsVariant}
                />
                Dùng làm biến thể SKU
              </label>
              <label className="flex cursor-pointer items-center gap-2">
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
