import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ChatCircleText,
  CheckCircle,
  EyeSlash,
  Star,
  Trash,
} from "@phosphor-icons/react";
import { marketingApi, type AdminReviewDto } from "@/features/marketing";
import { formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { Drawer } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function ReviewsPage() {
  const queryClient = useQueryClient();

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

  const [selected, setSelected] = React.useState<AdminReviewDto | null>(null);
  const [replyText, setReplyText] = React.useState("");

  const reviewsQuery = useQuery({
    queryKey: [
      "marketing",
      "reviews",
      {
        page,
        pageSize,
        keyword: searchValue,
        title: getParam("title"),
        content: getParam("content"),
        ratings:
          getParam("ratings") ||
          (getParam("rating") ? String(getParam("rating")) : undefined),
        isApproved: getBoolParam("isApproved"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      marketingApi.listReviews({
        page,
        size: pageSize,
        keyword: searchValue.trim() || undefined,
        title: getParam("title"),
        content: getParam("content"),
        ratings:
          getParam("ratings") ||
          (getParam("rating") ? String(getParam("rating")) : undefined),
        isApproved: getBoolParam("isApproved"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        sortBy,
        sortDir,
      }),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, isApproved }: { id: number; isApproved: boolean }) =>
      marketingApi.setReviewApproval(id, isApproved),
    onSuccess: (_res, vars) => {
      toast.success(
        vars.isApproved ? "Đã duyệt hiển thị đánh giá" : "Đã ẩn đánh giá",
      );
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "reviews"],
      });
      setSelected((prev) =>
        prev && prev.reviewId === vars.id
          ? { ...prev, isApproved: vars.isApproved }
          : prev,
      );
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Cập nhật đánh giá thất bại",
      ),
  });

  const replyMutation = useMutation({
    mutationFn: () =>
      marketingApi.replyReview(selected!.reviewId, replyText.trim()),
    onSuccess: () => {
      toast.success("Đã gửi phản hồi đánh giá");
      setReplyText("");
      setSelected(null);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "reviews"],
      });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Phản hồi thất bại"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => marketingApi.deleteReview(id),
    onSuccess: () => {
      toast.success("Đã xóa đánh giá");
      setSelected(null);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "reviews"],
      });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Xóa đánh giá thất bại"),
  });

  const columns = React.useMemo<ColumnDef<AdminReviewDto, unknown>[]>(
    () => [
      {
        accessorKey: "productName",
        header: "Sản phẩm",
        meta: {
          filter: {
            type: "text",
            key: "keyword",
            placeholder: "Tìm sản phẩm / tiêu đề...",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.productName}
            </div>
            <div className="text-xs text-foreground-subtle">
              {row.original.reviewerName}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "rating",
        header: "Số sao",
        meta: {
          filter: {
            type: "multi-select",
            key: "ratings",
            options: [5, 4, 3, 2, 1].map((s) => ({
              label: `${s} sao`,
              value: String(s),
            })),
          },
        },
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1 font-mono font-medium tabular-nums">
            <Star
              className="h-3.5 w-3.5 text-warning"
              weight="fill"
              aria-hidden="true"
            />
            {row.original.rating}/5
          </span>
        ),
      },
      {
        accessorKey: "content",
        header: "Nội dung",
        enableSorting: false,
        meta: {
          filter: {
            type: "text",
            key: "content",
            placeholder: "Tìm nội dung...",
          },
        },
        cell: ({ row }) => (
          <div className="max-w-md">
            {row.original.title && (
              <div className="text-xs font-semibold text-foreground">
                {row.original.title}
              </div>
            )}
            <p className="line-clamp-2 text-xs text-foreground-muted">
              {row.original.content || "—"}
            </p>
            {row.original.replyMessage && (
              <div className="mt-1 text-[11px] text-primary-ink">
                Đã phản hồi: {row.original.replyMessage}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "isApproved",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            key: "isApproved",
            options: [
              { label: "Đang hiển thị", value: "true" },
              { label: "Chờ duyệt / Ẩn", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isApproved ? "success" : "warning"}>
            {row.original.isApproved ? "Đang hiển thị" : "Chờ duyệt / Ẩn"}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày gửi",
        meta: {
          filter: {
            type: "date-range",
            fromKey: "createdFrom",
            toKey: "createdTo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-subtle">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5 sm:flex sm:min-h-0 sm:flex-1 sm:flex-col">
      <PageHeader
        title="Đánh giá sản phẩm"
        description="Kiểm duyệt, phản hồi và xử lý bình luận vi phạm trực tiếp từ ECommerce_BE."
      />

      <DataView.Root
        fillHeight
        data={reviewsQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={reviewsQuery.data?.total ?? 0}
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
        isLoading={reviewsQuery.isLoading}
      >
        <DataView.Toolbar searchPlaceholder="Tìm sản phẩm, tiêu đề hoặc nội dung..." />
        <DataView.FilterChips />
        <DataView.Content<AdminReviewDto>
          onRowClick={(row) => {
            setSelected(row);
            setReplyText(row.replyMessage ?? "");
          }}
        />
        <DataView.Pagination />
      </DataView.Root>

      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={selected?.productName ?? "Chi tiết đánh giá"}
        subtitle={
          selected
            ? `${selected.reviewerName} · ${selected.rating}/5 sao · ${formatDateTime(selected.createdAt)}`
            : undefined
        }
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <Badge dot variant={selected.isApproved ? "success" : "warning"}>
                {selected.isApproved ? "Đang hiển thị" : "Chờ duyệt / Ẩn"}
              </Badge>
              <div className="flex items-center gap-2">
                <Button
                  variant={selected.isApproved ? "outline" : "cta"}
                  size="sm"
                  disabled={approveMutation.isPending}
                  onClick={() =>
                    approveMutation.mutate({
                      id: selected.reviewId,
                      isApproved: !selected.isApproved,
                    })
                  }
                >
                  {selected.isApproved ? (
                    <>
                      <EyeSlash className="h-3.5 w-3.5" aria-hidden="true" />
                      Ẩn đánh giá
                    </>
                  ) : (
                    <>
                      <CheckCircle
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Duyệt hiển thị
                    </>
                  )}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(selected.reviewId)}
                >
                  <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl bg-surface-subtle p-3.5">
              {selected.title && (
                <div className="font-semibold text-foreground">
                  {selected.title}
                </div>
              )}
              <p className="whitespace-pre-wrap text-foreground-muted">
                {selected.content || "Không có nội dung."}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                replyMutation.mutate();
              }}
              className="space-y-2.5"
            >
              <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <ChatCircleText
                  className="h-4 w-4 text-primary-ink"
                  aria-hidden="true"
                />
                Phản hồi của cửa hàng
              </label>
              <Textarea
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Cảm ơn bạn đã tin tưởng và đánh giá sản phẩm..."
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={replyMutation.isPending}
                >
                  {replyMutation.isPending ? "Đang gửi..." : "Gửi phản hồi"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Drawer>
    </div>
  );
}
