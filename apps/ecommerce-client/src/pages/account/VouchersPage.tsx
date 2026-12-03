import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Ticket } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { accountApi } from "@/features/account";
import { formatDate, formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";

export default function VouchersPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const vouchersQuery = useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: accountApi.getVouchers,
  });

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Đã sao chép mã ${code}.`);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2000);
    } catch {
      toast.error("Không thể sao chép mã. Vui lòng thử lại.");
    }
  };

  const vouchers = vouchersQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Ví Voucher
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Các mã giảm giá cá nhân được lưu trong tài khoản của bạn.
          </p>
        </div>

        <Button variant="outline" size="sm" asChild>
          <Link to="/promotions">Xem khuyến mãi khác</Link>
        </Button>
      </div>

      {vouchersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
      ) : vouchers.length === 0 ? (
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
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {vouchers.map((voucher) => {
            const promo = voucher.promotion;
            const discountLabel = promo
              ? promo.type === 0
                ? `Giảm ${promo.value}%`
                : `Giảm ${formatVND(promo.value)}`
              : "Ưu đãi đặc biệt";
            const isCopied = copiedCode === voucher.code;

            return (
              <div
                key={voucher.couponId}
                className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="primary" className="price-text">
                      {discountLabel}
                    </Badge>
                    {promo?.endsAt && (
                      <span className="text-xs text-foreground-muted">
                        HSD: {formatDate(promo.endsAt)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-semibold text-foreground">
                    {promo?.name || "Mã giảm giá thành viên"}
                  </h2>

                  {promo?.startsAt && (
                    <p className="text-xs text-foreground-subtle">
                      Hiệu lực từ {formatDate(promo.startsAt)}
                      {promo.endsAt ? ` đến ${formatDate(promo.endsAt)}` : ""}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-dashed border-border-strong bg-surface-subtle px-3.5 py-2.5">
                  <span className="font-mono text-sm font-semibold tracking-wide text-foreground">
                    {voucher.code}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(voucher.code)}
                  >
                    {isCopied ? (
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
            );
          })}
        </div>
      )}
    </div>
  );
}
