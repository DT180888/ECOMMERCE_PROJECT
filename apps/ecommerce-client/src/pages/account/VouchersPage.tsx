import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Ticket } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accountApi, QueryErrorState, type VoucherDto } from "@/features/account";
import { cn } from "@/lib/cn";
import { formatDate, formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";

type VoucherFilterTab = "available" | "unavailable";

function isVoucherExpiredAt(voucher: VoucherDto, now: number): boolean {
  const endsAt = voucher.promotion?.endsAt;
  if (!endsAt) return false;
  const endTime = new Date(endsAt).getTime();
  return !Number.isNaN(endTime) && endTime < now;
}

interface PartitionedVoucher {
  voucher: VoucherDto;
  expired: boolean;
}

export default function VouchersPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<VoucherFilterTab>("available");
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const vouchersQuery = useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: accountApi.getVouchers,
  });

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Đã sao chép mã ${code}.`);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      toast.error("Không thể sao chép mã. Vui lòng thử lại.");
    }
  };

  const vouchers = useMemo(() => vouchersQuery.data ?? [], [vouchersQuery.data]);

  const { availableVouchers, unavailableVouchers } = useMemo(() => {
    const now = Date.now();
    const available: PartitionedVoucher[] = [];
    const unavailable: PartitionedVoucher[] = [];
    for (const v of vouchers) {
      const expired = isVoucherExpiredAt(v, now);
      if (v.isRedeemed || expired) {
        unavailable.push({ voucher: v, expired });
      } else {
        available.push({ voucher: v, expired: false });
      }
    }
    return { availableVouchers: available, unavailableVouchers: unavailable };
  }, [vouchers]);

  const displayedVouchers =
    activeTab === "available" ? availableVouchers : unavailableVouchers;

  return (
    <>
      <h1 className="sr-only">Ví Voucher</h1>
      <div className="flex flex-col gap-3 sm:gap-4">

      {!vouchersQuery.isLoading && !vouchersQuery.isError && vouchers.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-0">
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as VoucherFilterTab)}
          >
            <TabsList className="inline-flex h-auto rounded-lg border border-border bg-surface p-1 shadow-card">
              <TabsTrigger
                value="available"
                className="min-h-[34px] rounded-md px-3.5 py-1.5 text-xs text-foreground-muted hover:text-foreground data-[state=active]:bg-primary data-[state=active]:font-semibold data-[state=active]:text-primary-foreground data-[state=active]:shadow-none sm:text-sm"
              >
                Khả dụng ({availableVouchers.length})
              </TabsTrigger>
              <TabsTrigger
                value="unavailable"
                className="min-h-[34px] rounded-md px-3.5 py-1.5 text-xs text-foreground-muted hover:text-foreground data-[state=active]:bg-primary data-[state=active]:font-semibold data-[state=active]:text-primary-foreground data-[state=active]:shadow-none sm:text-sm"
              >
                Đã dùng / Hết hạn ({unavailableVouchers.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" size="sm" asChild className="shrink-0 bg-surface shadow-card">
            <Link to="/promotions">Xem khuyến mãi khác</Link>
          </Button>
        </div>
      ) : (
        <div className="flex justify-end px-4 sm:px-0">
          <Button variant="outline" size="sm" asChild className="bg-surface shadow-card">
            <Link to="/promotions">Xem khuyến mãi khác</Link>
          </Button>
        </div>
      )}

      {vouchersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 px-4 sm:px-0 xl:grid-cols-2">
          <Skeleton className="h-32 rounded-lg" />
          <Skeleton className="h-32 rounded-lg" />
        </div>
      ) : vouchersQuery.isError ? (
        <div className="px-4 sm:px-0">
          <QueryErrorState
            title="Không thể tải ví voucher"
            onRetry={() => void vouchersQuery.refetch()}
            isRetrying={vouchersQuery.isFetching}
          />
        </div>
      ) : vouchers.length === 0 ? (
        <div className="mx-4 rounded-lg border border-border bg-surface shadow-card sm:mx-0">
          <EmptyState
            icon={<Ticket className="h-6 w-6" />}
            title="Ví voucher đang trống"
            description="Bạn chưa có mã giảm giá nào được lưu. Theo dõi trang khuyến mãi để nhận ưu đãi mới."
            action={
              <Button asChild>
                <Link to="/promotions">Khám phá ưu đãi</Link>
              </Button>
            }
          />
        </div>
      ) : displayedVouchers.length === 0 ? (
        <div className="mx-4 rounded-lg border border-border bg-surface shadow-card sm:mx-0">
          <EmptyState
            icon={<Ticket className="h-6 w-6" />}
            title={
              activeTab === "available"
                ? "Không còn voucher khả dụng"
                : "Chưa có voucher đã dùng hoặc hết hạn"
            }
            description={
              activeTab === "available"
                ? "Tất cả voucher của bạn đã được sử dụng hoặc hết hạn."
                : "Các voucher đã dùng hoặc hết hạn sẽ hiển thị tại đây."
            }
            action={
              activeTab === "available" && unavailableVouchers.length > 0 ? (
                <Button
                  variant="outline"
                  onClick={() => setActiveTab("unavailable")}
                >
                  Xem voucher đã dùng / hết hạn
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 px-4 sm:px-0 xl:grid-cols-2">
          {displayedVouchers.map(({ voucher, expired }) => {
            const promo = voucher.promotion;
            const isDisabled = voucher.isRedeemed || expired;
            const stubValue = promo
              ? promo.type === 0
                ? `-${promo.value}%`
                : promo.value >= 1000 && promo.value % 1000 === 0
                  ? `-${promo.value / 1000}K`
                  : `-${formatVND(promo.value)}`
              : "ƯU ĐÃI";
            const isCopied = copiedCode === voucher.code;

            return (
              <div
                key={voucher.couponId}
                className={cn(
                  "group relative flex overflow-hidden rounded-lg border border-border bg-surface shadow-card transition-colors",
                  isDisabled ? "opacity-65" : "hover:border-border-strong"
                )}
              >
                {/* Left Ticket Stub */}
                <div
                  className={cn(
                    "relative flex w-24 shrink-0 flex-col items-center justify-center border-r border-dashed p-3 text-center sm:w-28",
                    isDisabled
                      ? "border-border-strong/50 bg-surface-subtle text-foreground-muted"
                      : "border-primary-foreground/30 bg-primary text-primary-foreground"
                  )}
                >
                  <span className="price-text max-w-full break-words text-base font-extrabold leading-tight tracking-tight sm:text-lg">
                    {stubValue}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider opacity-85">
                    MÃ GIẢM GIÁ
                  </span>

                  {/* Semicircular ticket notch cutouts on the seam */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -right-2 -top-2 h-4 w-4 rounded-full border-b border-border bg-background transition-colors",
                      !isDisabled && "group-hover:border-border-strong"
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -bottom-2 -right-2 h-4 w-4 rounded-full border-t border-border bg-background transition-colors",
                      !isDisabled && "group-hover:border-border-strong"
                    )}
                  />
                </div>

                {/* Right Ticket Body */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="line-clamp-1 text-sm font-bold tracking-tight text-foreground sm:text-base">
                        {promo?.name || "Mã giảm giá thành viên"}
                      </h2>
                      {voucher.isRedeemed ? (
                        <Badge variant="neutral">Đã sử dụng</Badge>
                      ) : expired ? (
                        <Badge variant="danger">Hết hạn</Badge>
                      ) : null}
                    </div>

                    <div className="price-text flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-foreground-muted">
                      {promo?.endsAt && <span>HSD: {formatDate(promo.endsAt)}</span>}
                      {promo?.startsAt && (
                        <span className="text-foreground-subtle">
                          Từ {formatDate(promo.startsAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="price-text truncate rounded border border-dashed border-border-strong bg-surface-subtle px-2.5 py-1 font-mono text-xs font-semibold tracking-wide text-foreground sm:text-sm">
                      {voucher.code}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isDisabled}
                      onClick={() => void handleCopy(voucher.code)}
                      className="shrink-0"
                    >
                      {isDisabled ? (
                        voucher.isRedeemed ? "Đã dùng" : "Hết hạn"
                      ) : isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Đã chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Sao chép
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </>
  );
}
