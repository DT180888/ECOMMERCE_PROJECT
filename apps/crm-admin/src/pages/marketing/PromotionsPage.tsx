import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilSimple, Plus, Ticket, Trash } from "@phosphor-icons/react";
import {
  marketingApi,
  PROMOTION_SCOPE_LABELS,
  PROMOTION_TYPE_LABELS,
  type PromotionDto,
} from "@/services/marketingApi";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function PromotionsPage() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Promotions.Create);
  const canEdit = hasPermission(PERMISSIONS.Promotions.Edit);
  const canDelete = hasPermission(PERMISSIONS.Promotions.Delete);

  const {
    searchParams,
    setSearchParams,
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
    searchKey: "search",
  });

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PromotionDto | null>(null);
  const [inspectPromo, setInspectPromo] = React.useState<PromotionDto | null>(
    null,
  );
  const [couponCount, setCouponCount] = React.useState("10");

  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState("0");
  const [value, setValue] = React.useState("15");
  const [scope, setScope] = React.useState("0");
  const [maxRedemptions, setMaxRedemptions] = React.useState("");
  const [minOrderAmount, setMinOrderAmount] = React.useState("");
  const [maxDiscountAmount, setMaxDiscountAmount] = React.useState("");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  React.useEffect(() => {
    if (searchParams.get("create") === "1") {
      setEditing(null);
      setFormOpen(true);
    }
  }, [searchParams]);

  const listQuery = useQuery({
    queryKey: [
      "marketing",
      "promotions",
      {
        page,
        pageSize,
        search: searchValue,
        code: getParam("code"),
        name: getParam("name"),
        type: getNumberParam("type"),
        isActive: getBoolParam("isActive"),
        endsFrom: getParam("endsFrom"),
        endsTo: getParam("endsTo"),
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      marketingApi.listPromotions({
        page,
        size: pageSize,
        search: searchValue.trim() || undefined,
        code: getParam("code"),
        name: getParam("name"),
        type: getNumberParam("type"),
        isActive: getBoolParam("isActive"),
        endsFrom: getParam("endsFrom"),
        endsTo: getParam("endsTo"),
        sortBy,
        sortDir,
      }),
  });

  const couponsQuery = useQuery({
    queryKey: ["marketing", "coupons", inspectPromo?.promotionId],
    queryFn: () => marketingApi.listCoupons(inspectPromo!.promotionId, 1, 50),
    enabled: inspectPromo !== null,
  });

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setName("");
    setType("0");
    setValue("15");
    setScope("0");
    setMaxRedemptions("");
    setMinOrderAmount("");
    setMaxDiscountAmount("");
    setStartsAt("");
    setEndsAt("");
    setIsActive(true);
    setFormOpen(true);
  };

  const openEdit = async (p: PromotionDto) => {
    let full = p;
    try {
      full = await marketingApi.getPromotion(p.promotionId);
    } catch {
      // Fallback to list row if detail lookup fails
    }
    setEditing(full);
    setCode(full.code ?? "");
    setName(full.name);
    setType(String(full.type));
    setValue(String(full.value));
    const resolvedScope =
      full.scope !== undefined && full.scope !== null
        ? String(full.scope)
        : full.categoryIds.length > 0
          ? "1"
          : full.productIds.length > 0
            ? "2"
            : "0";
    setScope(resolvedScope);
    setMaxRedemptions(full.maxRedemptions ? String(full.maxRedemptions) : "");
    setMinOrderAmount(
      full.minOrderAmount != null ? String(full.minOrderAmount) : "",
    );
    setMaxDiscountAmount(
      full.maxDiscountAmount != null ? String(full.maxDiscountAmount) : "",
    );
    setStartsAt(full.startsAt ? full.startsAt.slice(0, 16) : "");
    setEndsAt(full.endsAt ? full.endsAt.slice(0, 16) : "");
    setIsActive(full.isActive);
    setFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: code.trim() ? code.trim().toUpperCase() : null,
        name: name.trim(),
        type: Number(type),
        value: Math.max(1, Number(value) || 1),
        scope: Number(scope),
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : null,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
        isActive,
        categoryIds: editing?.categoryIds,
        productIds: editing?.productIds,
      };
      if (editing) {
        await marketingApi.updatePromotion(editing.promotionId, payload);
      } else {
        await marketingApi.createPromotion(payload);
      }
    },
    onSuccess: () => {
      toast(
        editing ? "Đã cập nhật khuyến mãi" : "Đã tạo chương trình khuyến mãi",
      );
      setFormOpen(false);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("create");
          return next;
        },
        { replace: true },
      );
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu khuyến mãi thất bại",
        "error",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => marketingApi.deletePromotion(id),
    onSuccess: () => {
      toast("Đã xóa chương trình khuyến mãi");
      setInspectPromo(null);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Xóa khuyến mãi thất bại",
        "error",
      ),
  });

  const generateCouponsMutation = useMutation({
    mutationFn: () =>
      marketingApi.generateCoupons(
        inspectPromo!.promotionId,
        Math.min(1000, Math.max(1, Number(couponCount) || 1)),
      ),
    onSuccess: (codes) => {
      toast(`Đã sinh ${codes.length} mã coupon mới`);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "coupons", inspectPromo?.promotionId],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Sinh mã coupon thất bại",
        "error",
      ),
  });

  const columns = React.useMemo<ColumnDef<PromotionDto, unknown>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Mã Code",
        meta: {
          filter: {
            type: "text",
            paramKey: "code",
            label: "Mã Code",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-primary-ink">
            {row.original.code || `PRM-${row.original.promotionId}`}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Chương trình",
        meta: {
          filter: {
            type: "text",
            paramKey: "name",
            label: "Tên chương trình",
          },
        },
      },
      {
        accessorKey: "type",
        header: "Mức giảm",
        meta: {
          filter: {
            type: "select",
            paramKey: "type",
            label: "Loại ưu đãi",
            options: Object.entries(PROMOTION_TYPE_LABELS).map(([k, label]) => ({
              label,
              value: k,
            })),
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {row.original.type === 0
              ? `${row.original.value}%`
              : formatCurrency(row.original.value)}
          </span>
        ),
      },
      {
        accessorKey: "redemptionsCount",
        header: "Lượt dùng",
        cell: ({ row }) => (
          <span className="font-mono tabular-nums">
            {row.original.redemptionsCount} / {row.original.maxRedemptions ?? "∞"}
          </span>
        ),
      },
      {
        accessorKey: "endsAt",
        header: "Hết hạn",
        meta: {
          filter: {
            type: "date-range",
            fromParamKey: "endsFrom",
            toParamKey: "endsTo",
            label: "Hạn dùng",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
            {row.original.endsAt
              ? formatDate(row.original.endsAt)
              : "Không giới hạn"}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            paramKey: "isActive",
            label: "Trạng thái",
            options: [
              { label: "Đang bật", value: "true" },
              { label: "Tạm tắt", value: "false" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isActive ? "success" : "neutral"}>
            {row.original.isActive ? "Đang bật" : "Tạm tắt"}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Chương trình khuyến mãi"
        description="Quản lý mã giảm giá, hạn mức sử dụng và sinh mã coupon từ ECommerce_BE."
        actions={
          canCreate ? (
            <Button
              variant="cta"
              onClick={() => {
                openCreate();
                setSearchParams(
                  (prev) => {
                    const next = new URLSearchParams(prev);
                    next.set("create", "1");
                    return next;
                  },
                  { replace: true },
                );
              }}
            >
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Tạo khuyến mãi
            </Button>
          ) : undefined
        }
      />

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
        searchPlaceholder="Tìm mã hoặc tên chương trình..."
        onRowClick={(row) => setInspectPromo(row)}
      />

      <Drawer
        open={Boolean(inspectPromo)}
        onOpenChange={(open) => {
          if (!open) setInspectPromo(null);
        }}
        title={inspectPromo?.name ?? ""}
        subtitle={
          inspectPromo?.code
            ? `Code: ${inspectPromo.code}`
            : `ID #${inspectPromo?.promotionId}`
        }
      >
        {inspectPromo && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <Badge dot variant={inspectPromo.isActive ? "success" : "neutral"}>
                {inspectPromo.isActive ? "Đang bật" : "Tạm tắt"}
              </Badge>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const p = inspectPromo;
                      setInspectPromo(null);
                      openEdit(p);
                    }}
                  >
                    <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                    Chỉnh sửa
                  </Button>
                )}
                {canDelete && (
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={deleteMutation.isPending}
                    onClick={() =>
                      deleteMutation.mutate(inspectPromo.promotionId)
                    }
                  >
                    <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                    Xóa
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-subtle p-3.5">
              <div>
                <div className="text-xs text-foreground-subtle">Loại ưu đãi</div>
                <div className="mt-1 font-medium">
                  {PROMOTION_TYPE_LABELS[inspectPromo.type] ??
                    `Loại ${inspectPromo.type}`}
                </div>
              </div>
              <div>
                <div className="text-xs text-foreground-subtle">
                  Giá trị & Lượt dùng
                </div>
                <div className="mt-1 font-mono font-semibold">
                  {inspectPromo.type === 0
                    ? `${inspectPromo.value}%`
                    : formatCurrency(inspectPromo.value)}{" "}
                  · {inspectPromo.redemptionsCount}/
                  {inspectPromo.maxRedemptions ?? "∞"}
                </div>
              </div>
            </div>

            {/* Coupons management */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                  <Ticket className="h-4 w-4 text-primary" aria-hidden="true" />
                  Danh sách Coupon ({couponsQuery.data?.total ?? 0})
                </div>
              </div>

              {canCreate && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    generateCouponsMutation.mutate();
                  }}
                  className="flex items-center gap-2"
                >
                  <Input
                    type="number"
                    min={1}
                    max={1000}
                    className="w-28 font-mono"
                    value={couponCount}
                    onChange={(e) => setCouponCount(e.target.value)}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={generateCouponsMutation.isPending}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Sinh thêm coupon
                  </Button>
                </form>
              )}

              <div className="max-h-64 space-y-1.5 overflow-y-auto">
                {couponsQuery.isLoading ? (
                  <div className="py-6 text-center text-xs text-foreground-subtle">
                    Đang tải mã coupon...
                  </div>
                ) : (couponsQuery.data?.items ?? []).length === 0 ? (
                  <div className="py-6 text-center text-xs text-foreground-subtle">
                    Chưa có mã coupon riêng cho chương trình này.
                  </div>
                ) : (
                  (couponsQuery.data?.items ?? []).map((c) => (
                    <div
                      key={c.couponId}
                      className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-semibold text-primary-ink">
                        {c.code}
                      </span>
                      <Badge variant={c.isRedeemed ? "neutral" : "success"}>
                        {c.isRedeemed ? "Đã sử dụng" : "Chưa dùng"}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                next.delete("create");
                return next;
              },
              { replace: true },
            );
          }
        }}
      >
        <DialogContent
          title={editing ? "Cập nhật khuyến mãi" : "Tạo chương trình khuyến mãi"}
          className="max-w-xl"
        >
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
                <label className="mb-1 block text-xs font-medium">
                  Mã giảm giá (Code)
                </label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="WELCOME15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Phạm vi áp dụng
                </label>
                <Select value={scope} onValueChange={setScope}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROMOTION_SCOPE_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Tên chương trình *
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Giảm 15% cho đơn hàng đầu tiên"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Loại giảm
                </label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROMOTION_TYPE_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Giá trị *
                </label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Đơn tối thiểu
                </label>
                <Input
                  type="number"
                  min={0}
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Giảm tối đa
                </label>
                <Input
                  type="number"
                  min={0}
                  value={maxDiscountAmount}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder="Không giới hạn"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Giới hạn lượt
                </label>
                <Input
                  type="number"
                  min={1}
                  value={maxRedemptions}
                  onChange={(e) => setMaxRedemptions(e.target.value)}
                  placeholder="Không giới hạn"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Bắt đầu</label>
                <DatePicker
                  showTime
                  portaled={false}
                  value={startsAt}
                  max={endsAt || undefined}
                  onChange={setStartsAt}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Kết thúc
                </label>
                <DatePicker
                  showTime
                  portaled={false}
                  value={endsAt}
                  min={startsAt || undefined}
                  onChange={setEndsAt}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <Checkbox checked={isActive} onCheckedChange={setIsActive} />
              Kích hoạt chương trình ngay
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setFormOpen(false)}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Đang lưu..." : "Lưu chương trình"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
