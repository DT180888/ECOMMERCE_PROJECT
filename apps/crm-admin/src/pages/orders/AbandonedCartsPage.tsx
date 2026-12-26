import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowClockwise, EnvelopeSimple } from "@phosphor-icons/react";
import {
  abandonedCartsApi,
  type AbandonedCartDto,
} from "@/features/orders";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";

export function AbandonedCartsPage() {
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
    getNumberParam,
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "keyword",
    defaultSort: { sortBy: "lastActivityAt", sortDir: "desc" },
  });

  const [inspectCart, setInspectCart] = React.useState<AbandonedCartDto | null>(
    null,
  );
  const [recoveryCart, setRecoveryCart] = React.useState<AbandonedCartDto | null>(
    null,
  );
  const [couponCode, setCouponCode] = React.useState("");
  const [customNote, setCustomNote] = React.useState("");

  const cartsQuery = useQuery({
    queryKey: [
      "crm",
      "abandoned-carts",
      {
        keyword: searchValue,
        customerName: getParam("customerName"),
        customerEmail: getParam("customerEmail"),
        customerPhone: getParam("customerPhone"),
        minTotalMinor: getNumberParam("minTotalMinor"),
        maxTotalMinor: getNumberParam("maxTotalMinor"),
        isRecovered: getBoolParam("isRecovered"),
        from: getParam("from"),
        to: getParam("to"),
        page,
        pageSize,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      abandonedCartsApi.list({
        keyword: searchValue.trim() || undefined,
        customerName: getParam("customerName"),
        customerEmail: getParam("customerEmail"),
        customerPhone: getParam("customerPhone"),
        minTotalMinor: getNumberParam("minTotalMinor"),
        maxTotalMinor: getNumberParam("maxTotalMinor"),
        isRecovered: getBoolParam("isRecovered"),
        from: getParam("from"),
        to: getParam("to"),
        page,
        pageSize,
        sortBy,
        sortDir,
      }),
  });

  const sendRecoveryMutation = useMutation({
    mutationFn: () =>
      abandonedCartsApi.sendRecovery(recoveryCart!.cartId, {
        couponCode: couponCode.trim() || undefined,
        customNote: customNote.trim() || undefined,
      }),
    onSuccess: (res) => {
      toast(`Đã gửi email nhắc tới ${res.recipientEmail}`, "success");
      setRecoveryCart(null);
      setCouponCode("");
      setCustomNote("");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "abandoned-carts"],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Gửi email thất bại", "error"),
  });

  const columns = React.useMemo<ColumnDef<AbandonedCartDto, unknown>[]>(
    () => [
      {
        accessorKey: "customerName",
        header: "Khách hàng",
        meta: {
          filter: {
            type: "text",
            key: "customerName",
            placeholder: "Tìm tên khách...",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium">
              {row.original.customerName ?? "Khách hàng"}
            </div>
            <div className="text-xs text-foreground-subtle">
              {row.original.customerEmail ??
                row.original.customerPhone ??
                row.original.userId}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "totalItemsCount",
        header: "SL SP",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.totalItemsCount}
          </span>
        ),
      },
      {
        accessorKey: "totalMinor",
        header: "Giá trị giỏ",
        meta: {
          filter: {
            type: "number-range",
            minKey: "minTotalMinor",
            maxKey: "maxTotalMinor",
            minPlaceholder: "Từ ₫",
            maxPlaceholder: "Đến ₫",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatCurrency(row.original.totalMinor)}
          </span>
        ),
      },
      {
        accessorKey: "recoveryCount",
        header: "Số lần nhắc",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.recoveryCount} lần
          </span>
        ),
      },
      {
        accessorKey: "lastActivityAt",
        header: "Hoạt động cuối",
        meta: {
          filter: {
            type: "date-range",
            fromKey: "from",
            toKey: "to",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDateTime(row.original.lastActivityAt)}
          </span>
        ),
      },
      {
        accessorKey: "isRecovered",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            key: "isRecovered",
            options: [
              { label: "Đã khôi phục", value: "true" },
              { label: "Chưa thanh toán", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isRecovered ? "success" : "warning"}>
            {row.original.isRecovered ? "Đã khôi phục" : "Chưa thanh toán"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              disabled={row.original.isRecovered}
              onClick={(e) => {
                e.stopPropagation();
                setRecoveryCart(row.original);
              }}
            >
              <EnvelopeSimple className="h-3.5 w-3.5" aria-hidden="true" />
              Gửi email
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        title="Giỏ hàng bỏ quên"
        description="Danh sách giỏ hàng chưa thanh toán — xem sản phẩm bên trong và gửi email khôi phục kèm mã ưu đãi."
        actions={
          <Button variant="outline" onClick={() => void cartsQuery.refetch()}>
            <ArrowClockwise className="h-4 w-4" aria-hidden="true" />
            Làm mới
          </Button>
        }
      />

      <DataView.Root
        fillHeight
        data={cartsQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={cartsQuery.data?.total ?? 0}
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
        isLoading={cartsQuery.isLoading}
      >
        <DataView.Toolbar searchPlaceholder="Tìm tên khách, email, số điện thoại..." />
        <DataView.FilterChips />
        <DataView.Content<AbandonedCartDto>
          onRowClick={(row) => setInspectCart(row)}
        />
        <DataView.Pagination />
      </DataView.Root>

      {/* Cart Detail Drawer */}
      <Drawer
        open={Boolean(inspectCart)}
        onOpenChange={(open) => {
          if (!open) setInspectCart(null);
        }}
        title={`Chi tiết giỏ hàng #${inspectCart?.cartId}`}
        subtitle={
          inspectCart
            ? `${inspectCart.customerName ?? "Khách"} · ${formatCurrency(inspectCart.totalMinor)} · ${inspectCart.totalItemsCount} sản phẩm`
            : undefined
        }
      >
        {inspectCart && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <Badge
                dot
                variant={inspectCart.isRecovered ? "success" : "warning"}
              >
                {inspectCart.isRecovered ? "Đã khôi phục" : "Chưa thanh toán"}
              </Badge>
              <div className="text-xs text-foreground-muted">
                Đã gửi nhắc: {inspectCart.recoveryCount} lần
              </div>
            </div>

            <div className="space-y-1 rounded-xl bg-surface-subtle p-3.5 text-xs">
              <div className="font-semibold text-foreground">
                Thông tin liên hệ
              </div>
              <div className="text-foreground">
                {inspectCart.customerName ?? "—"}
              </div>
              <div className="text-foreground-subtle">
                {inspectCart.customerEmail ?? "—"} ·{" "}
                {inspectCart.customerPhone ?? "—"}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                Sản phẩm trong giỏ ({inspectCart.items.length})
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {inspectCart.items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-center justify-between rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium text-foreground">
                        {item.productName}
                      </div>
                      <div className="font-mono text-foreground-subtle">
                        {item.skuCode} × {item.quantity}
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-primary-ink tabular-nums">
                      {formatCurrency(item.totalMinor)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="cta"
                className="w-full"
                disabled={inspectCart.isRecovered}
                onClick={() => {
                  const cart = inspectCart;
                  setInspectCart(null);
                  setRecoveryCart(cart);
                }}
              >
                <EnvelopeSimple className="h-4 w-4" aria-hidden="true" />
                Gửi email khôi phục đơn
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Send Recovery Email Dialog */}
      <Dialog
        open={Boolean(recoveryCart)}
        onOpenChange={(open) => {
          if (!open) setRecoveryCart(null);
        }}
      >
        <DialogContent title="Gửi email khôi phục giỏ hàng">
          {recoveryCart && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendRecoveryMutation.mutate();
              }}
              className="space-y-3.5 text-xs"
            >
              <div className="rounded-xl bg-surface-subtle p-3.5">
                <div className="font-medium text-foreground">
                  Gửi tới:{" "}
                  {recoveryCart.customerEmail ?? recoveryCart.customerName}
                </div>
                <div className="mt-0.5 text-foreground-subtle">
                  Giá trị giỏ: {formatCurrency(recoveryCart.totalMinor)} ·{" "}
                  {recoveryCart.totalItemsCount} sản phẩm
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Mã ưu đãi đính kèm (tùy chọn)</Label>
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="VD: COMEBACK10"
                  className="font-mono text-xs uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Lời nhắn riêng (tùy chọn)</Label>
                <Textarea
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Gửi bạn ưu đãi giảm giá đặc biệt để hoàn tất đơn hàng..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setRecoveryCart(null)}>
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="cta"
                  disabled={sendRecoveryMutation.isPending}
                >
                  {sendRecoveryMutation.isPending
                    ? "Đang gửi..."
                    : "Gửi email ngay"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
