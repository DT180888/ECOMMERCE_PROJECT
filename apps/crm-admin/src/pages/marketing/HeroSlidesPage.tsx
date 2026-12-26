import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Eye,
  EyeSlash,
  Image as ImageIcon,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { resolveAssetUrl } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { marketingApi, type HeroSlideDto } from "@/features/marketing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { PageHeader } from "@/components/ui/page-header";

export function HeroSlidesPage() {
  const navigate = useNavigate();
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
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
  });

  const slidesQuery = useQuery({
    queryKey: [
      "marketing",
      "hero-slides",
      {
        page,
        pageSize,
        keyword: searchValue,
        isActive: getBoolParam("isActive"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      marketingApi.listHeroSlides({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        isActive: getBoolParam("isActive"),
        sortBy: sortBy || "sortorder",
        sortDir: sortDir || "asc",
      }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => marketingApi.toggleHeroSlideStatus(id),
    onSuccess: () => {
      toast.success("Đã cập nhật trạng thái hiển thị.");
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "hero-slides"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể đổi trạng thái.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => marketingApi.deleteHeroSlide(id),
    onSuccess: () => {
      toast.success("Đã xóa banner.");
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "hero-slides"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể xóa banner.",
      );
    },
  });

  const columns: ColumnDef<HeroSlideDto>[] = [
    {
      id: "preview",
      header: "Hình ảnh",
      cell: ({ row }) => {
        const imgUrl =
          row.original.assets?.fullscreenDesktop?.url ||
          row.original.assets?.bannerDesktop?.url;
        return (
          <div className="h-14 w-24 overflow-hidden rounded-lg bg-surface-subtle">
            {imgUrl ? (
              <img
                src={resolveAssetUrl(imgUrl)}
                alt={row.original.titleText}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-foreground-subtle">
                <ImageIcon className="h-5 w-5" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "titleText",
      header: "Tiêu đề & Nhãn",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {row.original.titleText}
          </p>
          <p className="text-xs text-foreground-subtle">
            {[row.original.brandText, row.original.tagText]
              .filter(Boolean)
              .join(" · ") || "—"}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "actionUrl",
      header: "Liên kết đích",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground-subtle">
          {row.original.actionUrl || "/catalog"}
        </span>
      ),
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      cell: ({ row }) => (
        <span className="text-sm font-medium tabular-nums">
          {row.original.sortOrder}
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
            { label: "Đang ẩn", value: "false" },
          ],
        },
      },
      cell: ({ row }) => (
        <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
          {row.original.isActive ? "Đang hiển thị" : "Đang ẩn"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const slide = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            {canEdit && (
              <Button
                variant="ghost"
                size="sm"
                title={slide.isActive ? "Ẩn banner" : "Hiện banner"}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMutation.mutate(slide.id);
                }}
              >
                {slide.isActive ? (
                  <EyeSlash className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              title="Xem & chỉnh sửa chi tiết"
              asChild
              onClick={(e) => e.stopPropagation()}
            >
              <Link to={`/marketing/banners/${slide.id}`}>
                <PencilSimple className="h-4 w-4" />
              </Link>
            </Button>
            {canDelete && (
              <Button
                variant="ghost"
                size="sm"
                title="Xóa banner"
                className="text-danger hover:bg-danger-bg"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Xóa banner "${slide.titleText}"?`)) {
                    deleteMutation.mutate(slide.id);
                  }
                }}
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 sm:flex sm:min-h-0 sm:flex-1 sm:flex-col">
      <PageHeader
        title="Banner & Hero Slides"
        description="Nhấn vào từng banner để mở trang biên tập chi tiết và xem trước trên Desktop / Mobile."
        actions={
          canCreate ? (
            <Button asChild>
              <Link to="/marketing/banners/new">
                <Plus className="h-4 w-4" />
                Thêm banner
              </Link>
            </Button>
          ) : undefined
        }
      />

      <DataView.Root
        fillHeight
        columns={columns}
        data={slidesQuery.data?.items ?? []}
        isLoading={slidesQuery.isLoading}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={slidesQuery.data?.total ?? 0}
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
      >
        <DataView.Toolbar searchPlaceholder="Tìm theo tiêu đề hoặc thương hiệu..." />
        <DataView.FilterChips />
        <DataView.Content<HeroSlideDto>
          onRowClick={(row) => navigate(`/marketing/banners/${row.id}`)}
        />
        <DataView.Pagination />
      </DataView.Root>
    </div>
  );
}
