import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowLeft,
  Copy,
  FloppyDisk,
  Plus,
  Ticket,
  Trash,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import {
  marketingApi,
  PROMOTION_SCOPE_LABELS,
  PROMOTION_TYPE_LABELS,
  PromotionScopePicker,
  type CouponDto,
  type PromotionDto,
} from "@/features/marketing";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DataView } from "@/components/ui/data-view";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StickyPageBar } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

function resolvePromoScope(promo: PromotionDto): string {
  if (promo.scope !== undefined && promo.scope !== null) {
    return String(promo.scope);
  }
  if ((promo.collectionIds ?? []).length > 0) return "3";
  if (promo.categoryIds.length > 0) return "1";
  if (promo.productIds.length > 0) return "2";
  return "0";
}

export function PromotionDetailPage() {
  const { promotionId } = useParams<{ promotionId: string }>();
  const id = Number(promotionId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const canCreate = hasPermission(PERMISSIONS.Promotions.Create);
  const canEdit = hasPermission(PERMISSIONS.Promotions.Edit);
  const canDelete = hasPermission(PERMISSIONS.Promotions.Delete);

  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState("0");
  const [value, setValue] = React.useState("0");
  const [scope, setScope] = React.useState("0");
  const [maxRedemptions, setMaxRedemptions] = React.useState("");
  const [minOrderAmount, setMinOrderAmount] = React.useState("");
  const [maxDiscountAmount, setMaxDiscountAmount] = React.useState("");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [buyQuantity, setBuyQuantity] = React.useState("");
  const [getQuantity, setGetQuantity] = React.useState("");
  const [dailyStartTime, setDailyStartTime] = React.useState("");
  const [dailyEndTime, setDailyEndTime] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [categoryIds, setCategoryIds] = React.useState<number[]>([]);
  const [productIds, setProductIds] = React.useState<number[]>([]);
  const [collectionIds, setCollectionIds] = React.useState<number[]>([]);

  const [couponPage, setCouponPage] = React.useState(1);
  const [couponPageSize, setCouponPageSize] = React.useState(20);
  const [genCount, setGenCount] = React.useState("10");

  const promoQuery = useQuery({
    queryKey: ["marketing", "promotion", id],
    queryFn: () => marketingApi.getPromotion(id),
    enabled: Number.isFinite(id) && id > 0,
  });

  const couponsQuery = useQuery({
    queryKey: ["marketing", "promotion-coupons", id, couponPage, couponPageSize],
    queryFn: () => marketingApi.listCoupons(id, couponPage, couponPageSize),
    enabled: Number.isFinite(id) && id > 0,
  });

  const promo = promoQuery.data;

  React.useEffect(() => {
    if (!promo) return;
    setCode(promo.code ?? "");
    setName(promo.name);
    setType(String(promo.type));
    setValue(String(promo.value));
    setScope(resolvePromoScope(promo));
    setMaxRedemptions(promo.maxRedemptions ? String(promo.maxRedemptions) : "");
    setMinOrderAmount(
      promo.minOrderAmount != null ? String(promo.minOrderAmount) : "",
    );
    setMaxDiscountAmount(
      promo.maxDiscountAmount != null ? String(promo.maxDiscountAmount) : "",
    );
    setStartsAt(promo.startsAt ? promo.startsAt.slice(0, 10) : "");
    setEndsAt(promo.endsAt ? promo.endsAt.slice(0, 10) : "");
    setBuyQuantity(promo.buyQuantity != null ? String(promo.buyQuantity) : "");
    setGetQuantity(promo.getQuantity != null ? String(promo.getQuantity) : "");
    setDailyStartTime(promo.dailyStartTime ?? "");
    setDailyEndTime(promo.dailyEndTime ?? "");
    setIsActive(promo.isActive);
    setCategoryIds(promo.categoryIds ?? []);
    setProductIds(promo.productIds ?? []);
    setCollectionIds(promo.collectionIds ?? []);
  }, [promo]);

  const updateMutation = useMutation({
    mutationFn: () =>
      marketingApi.updatePromotion(id, {
        code: code.trim() || null,
        name: name.trim(),
        type: Number(type),
        value: Number(value) || 0,
        scope: Number(scope),
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : null,
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        startsAt: startsAt
          ? new Date(`${startsAt}T00:00:00Z`).toISOString()
          : null,
        endsAt: endsAt ? new Date(`${endsAt}T23:59:59Z`).toISOString() : null,
        isActive,
        categoryIds: Number(scope) === 1 ? categoryIds : [],
        productIds: Number(scope) === 2 ? productIds : [],
        collectionIds: Number(scope) === 3 ? collectionIds : [],
        buyQuantity: buyQuantity ? Number(buyQuantity) : null,
        getQuantity: getQuantity ? Number(getQuantity) : null,
        dailyStartTime: dailyStartTime.trim() || null,
        dailyEndTime: dailyEndTime.trim() || null,
      }),
    onSuccess: () => {
      toast.success("Đã lưu thay đổi chương trình khuyến mãi");
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotion", id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Cập nhật khuyến mãi thất bại",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: () => marketingApi.deletePromotion(id),
    onSuccess: () => {
      toast.success("Đã xóa chương trình khuyến mãi");
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
      navigate("/marketing/promotions", { replace: true });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Không xóa được chương trình",
      ),
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      marketingApi.generateCoupons(
        id,
        Math.max(1, Math.min(50, Number(genCount) || 5)),
      ),
    onSuccess: (codes) => {
      toast.success(`Đã sinh ${codes.length} mã coupon mới`);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotion-coupons", id],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Sinh mã coupon thất bại",
      ),
  });

  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/marketing/promotions");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Tên chương trình không được để trống");
      return;
    }
    const numVal = Number(value);
    if (!Number.isFinite(numVal) || numVal <= 0) {
      toast.error("Giá trị giảm phải lớn hơn 0");
      return;
    }
    if (Number(type) === 0 && numVal > 100) {
      toast.error("Phần trăm giảm không được vượt quá 100%");
      return;
    }
    if (startsAt && endsAt && endsAt < startsAt) {
      toast.error("Ngày kết thúc phải sau hoặc bằng ngày bắt đầu");
      return;
    }
    const scopeNum = Number(scope);
    if (scopeNum === 1 && categoryIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 danh mục áp dụng");
      return;
    }
    if (scopeNum === 2 && productIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 sản phẩm áp dụng");
      return;
    }
    if (scopeNum === 3 && collectionIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 bộ sưu tập áp dụng");
      return;
    }
    updateMutation.mutate();
  };

  const couponColumns = React.useMemo<ColumnDef<CouponDto, unknown>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Mã coupon",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-primary-ink">
              {row.original.code}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Sao chép mã ${row.original.code}`}
              onClick={(e) => {
                e.stopPropagation();
                void navigator.clipboard.writeText(row.original.code);
                toast.success(`Đã sao chép mã ${row.original.code}`);
              }}
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        ),
      },
      {
        accessorKey: "isRedeemed",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge dot variant={row.original.isRedeemed ? "neutral" : "success"}>
            {row.original.isRedeemed ? "Đã dùng" : "Chưa dùng"}
          </Badge>
        ),
      },
      {
        accessorKey: "redeemedBy",
        header: "Người sử dụng",
        cell: ({ row }) => (
          <span className="text-xs text-foreground-subtle">
            {row.original.redeemedBy ?? "—"}
          </span>
        ),
      },
      {
        accessorKey: "redeemedAt",
        header: "Thời gian dùng",
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-subtle">
            {row.original.redeemedAt
              ? formatDateTime(row.original.redeemedAt)
              : "—"}
          </span>
        ),
      },
    ],
    [],
  );

  if (promoQuery.isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-7" />
          <Skeleton className="h-96 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (promoQuery.isError || !promo) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-danger">
            {promoQuery.error instanceof Error
              ? promoQuery.error.message
              : `Không tìm thấy chương trình khuyến mãi #${promotionId}.`}
          </CardContent>
        </Card>
      </div>
    );
  }

  const usagePercent =
    promo.maxRedemptions && promo.maxRedemptions > 0
      ? Math.min(
          100,
          Math.round((promo.redemptionsCount / promo.maxRedemptions) * 100),
        )
      : null;

  return (
    <div className="space-y-5">
      <StickyPageBar
        onBack={handleBack}
        title={promo.name}
        badges={
          <div className="flex items-center gap-1.5">
            <Badge dot variant={promo.isActive ? "success" : "neutral"}>
              {promo.isActive ? "Đang chạy" : "Tạm dừng"}
            </Badge>
            {promo.code && (
              <Badge variant="primary" className="font-mono">
                {promo.code}
              </Badge>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash className="h-4 w-4" aria-hidden="true" />
                Xóa
              </Button>
            )}
            {canEdit && (
              <Button
                variant="cta"
                size="sm"
                disabled={updateMutation.isPending}
                onClick={handleSave}
              >
                <FloppyDisk className="h-4 w-4" aria-hidden="true" />
                {updateMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-surface p-4 shadow-card">
              <div className="text-xs text-foreground-subtle">Mức giảm</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-primary-ink">
                {promo.type === 0
                  ? `${promo.value}%`
                  : formatCurrency(promo.value)}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-foreground-subtle">
                {PROMOTION_SCOPE_LABELS[Number(resolvePromoScope(promo))] ??
                  "Toàn bộ đơn hàng"}
              </div>
            </div>

            <div className="rounded-xl bg-surface p-4 shadow-card">
              <div className="text-xs text-foreground-subtle">Lượt đã dùng</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
                {formatNumber(promo.redemptionsCount)}
                {promo.maxRedemptions ? (
                  <span className="text-xs font-normal text-foreground-subtle">
                    {" "}
                    / {formatNumber(promo.maxRedemptions)}
                  </span>
                ) : null}
              </div>
              {usagePercent !== null ? (
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              ) : (
                <div className="mt-0.5 text-[11px] text-foreground-subtle">
                  Không giới hạn lượt
                </div>
              )}
            </div>

            <div className="rounded-xl bg-surface p-4 shadow-card">
              <div className="text-xs text-foreground-subtle">Mã Coupon riêng</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
                {couponsQuery.isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  formatNumber(couponsQuery.data?.total ?? 0)
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-foreground-subtle">
                Tổng mã đã sinh
              </div>
            </div>
          </div>

          <DataView.Root
            maxHeight
            data={couponsQuery.data?.items ?? []}
            columns={couponColumns}
            manualPagination
            page={couponPage}
            pageSize={couponPageSize}
            total={couponsQuery.data?.total ?? 0}
            onPageChange={setCouponPage}
            onPageSizeChange={(s) => {
              setCouponPageSize(s);
              setCouponPage(1);
            }}
            isLoading={couponsQuery.isLoading}
          >
            <DataView.Header
              title={
                <span className="flex items-center gap-2">
                  <Ticket
                    className="h-4 w-4 text-primary-ink"
                    aria-hidden="true"
                  />
                  <span>
                    Danh sách mã Coupon ({couponsQuery.data?.total ?? 0})
                  </span>
                </span>
              }
              description="Sinh lô mã dùng 1 lần và sao chép gửi cho khách hàng"
            />
            <DataView.Toolbar hideSearch>
              {canCreate && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    generateMutation.mutate();
                  }}
                  className="flex items-center gap-2"
                >
                  <Input
                    type="number"
                    min={1}
                    max={50}
                    value={genCount}
                    onChange={(e) => setGenCount(e.target.value)}
                    className="w-20"
                    aria-label="Số lượng mã coupon cần sinh"
                  />
                  <Button
                    type="submit"
                    variant="cta"
                    size="sm"
                    disabled={generateMutation.isPending}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {generateMutation.isPending ? "Đang sinh..." : "Sinh mã"}
                  </Button>
                </form>
              )}
            </DataView.Toolbar>
            <DataView.Content emptyMessage="Chưa có mã coupon riêng cho chương trình này." />
            <DataView.Pagination />
          </DataView.Root>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-[72px] lg:self-start">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Cấu hình chương trình</CardTitle>
                <CardDescription>
                  Điều chỉnh mức giảm, phạm vi và thời hạn áp dụng
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="promo-name">Tên chương trình *</Label>
                  <Input
                    id="promo-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={!canEdit}
                    placeholder="VD: Flash Sale Mùa Hè"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="promo-code">Mã áp dụng chung</Label>
                  <Input
                    id="promo-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={!canEdit}
                    placeholder="Để trống nếu chỉ dùng coupon riêng"
                    className="font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="promo-type">Loại giảm giá</Label>
                    <Select
                      value={type}
                      onValueChange={setType}
                      disabled={!canEdit}
                    >
                      <SelectTrigger id="promo-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PROMOTION_TYPE_LABELS).map(
                          ([k, label]) => (
                            <SelectItem key={k} value={k}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="promo-value">
                      Giá trị ({Number(type) === 0 ? "%" : "VNĐ"}) *
                    </Label>
                    <Input
                      id="promo-value"
                      type="number"
                      min={0}
                      max={Number(type) === 0 ? 100 : undefined}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      disabled={!canEdit}
                    />
                  </div>
                </div>

                {(Number(type) === 2 || Number(type) === 3) && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl bg-surface-subtle p-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="promo-buy-qty">
                        {Number(type) === 2 ? "Số lượng mua (X)" : "Số lượng tối thiểu trong Combo"}
                      </Label>
                      <Input
                        id="promo-buy-qty"
                        type="number"
                        min={1}
                        value={buyQuantity}
                        onChange={(e) => setBuyQuantity(e.target.value)}
                        disabled={!canEdit}
                        placeholder="VD: 2"
                      />
                    </div>
                    {Number(type) === 2 && (
                      <div className="space-y-1.5">
                        <Label htmlFor="promo-get-qty">Số lượng tặng (Y)</Label>
                        <Input
                          id="promo-get-qty"
                          type="number"
                          min={1}
                          value={getQuantity}
                          onChange={(e) => setGetQuantity(e.target.value)}
                          disabled={!canEdit}
                          placeholder="VD: 1"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="promo-scope">Phạm vi áp dụng</Label>
                    <Select
                      value={scope}
                      onValueChange={setScope}
                      disabled={!canEdit}
                    >
                      <SelectTrigger id="promo-scope">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PROMOTION_SCOPE_LABELS).map(
                          ([k, label]) => (
                            <SelectItem key={k} value={k}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="promo-max-redemptions">
                      Giới hạn lượt dùng
                    </Label>
                    <Input
                      id="promo-max-redemptions"
                      type="number"
                      min={1}
                      value={maxRedemptions}
                      onChange={(e) => setMaxRedemptions(e.target.value)}
                      disabled={!canEdit}
                      placeholder="Không giới hạn"
                    />
                  </div>
                </div>

                <PromotionScopePicker
                  scope={Number(scope)}
                  categoryIds={categoryIds}
                  onCategoryIdsChange={setCategoryIds}
                  productIds={productIds}
                  onProductIdsChange={setProductIds}
                  collectionIds={collectionIds}
                  onCollectionIdsChange={setCollectionIds}
                  disabled={!canEdit}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="promo-min-order">Đơn tối thiểu (VNĐ)</Label>
                    <Input
                      id="promo-min-order"
                      type="number"
                      min={0}
                      value={minOrderAmount}
                      onChange={(e) => setMinOrderAmount(e.target.value)}
                      disabled={!canEdit}
                      placeholder="Không yêu cầu"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="promo-max-discount">
                      Giảm tối đa (VNĐ)
                    </Label>
                    <Input
                      id="promo-max-discount"
                      type="number"
                      min={0}
                      value={maxDiscountAmount}
                      onChange={(e) => setMaxDiscountAmount(e.target.value)}
                      disabled={!canEdit}
                      placeholder="Không giới hạn"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Ngày bắt đầu</Label>
                    <DatePicker
                      value={startsAt}
                      onChange={setStartsAt}
                      disabled={!canEdit}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ngày kết thúc</Label>
                    <DatePicker
                      value={endsAt}
                      min={startsAt || undefined}
                      onChange={setEndsAt}
                      disabled={!canEdit}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="promo-daily-start">Khung giờ Flash Sale (Bắt đầu)</Label>
                    <Input
                      id="promo-daily-start"
                      type="time"
                      value={dailyStartTime}
                      onChange={(e) => setDailyStartTime(e.target.value)}
                      disabled={!canEdit}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="promo-daily-end">Khung giờ Flash Sale (Kết thúc)</Label>
                    <Input
                      id="promo-daily-end"
                      type="time"
                      value={dailyEndTime}
                      onChange={(e) => setDailyEndTime(e.target.value)}
                      disabled={!canEdit}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-foreground">
                  <Checkbox
                    checked={isActive}
                    onCheckedChange={setIsActive}
                    disabled={!canEdit}
                  />
                  <span>Kích hoạt chương trình khuyến mãi</span>
                </label>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent
          title="Xác nhận xóa khuyến mãi"
          description={`Chương trình "${promo.name}" sẽ bị xóa vĩnh viễn cùng các mã coupon liên quan.`}
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa chương trình"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
