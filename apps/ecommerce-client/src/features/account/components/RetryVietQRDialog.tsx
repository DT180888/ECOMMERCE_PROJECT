import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowClockwise,
  Check,
  CheckCircle,
  Copy,
  QrCode,
  SpinnerGap,
} from "@phosphor-icons/react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { accountApi } from "../api";

export interface RetryVietQRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: number;
  orderNumber: string;
  totalMinor: number;
}

export function RetryVietQRDialog({
  open,
  onOpenChange,
  orderId,
  orderNumber,
  totalMinor,
}: RetryVietQRDialogProps) {
  const queryClient = useQueryClient();
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [paidDetected, setPaidDetected] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const transferContent = `ORD${orderId}`;

  const createUrlMutation = useMutation({
    mutationFn: () =>
      accountApi.createPaymentUrl({
        orderId,
        returnUrl: `${window.location.origin}/account/orders/${orderId}`,
      }),
    onSuccess: (res) => {
      setQrUrl(res.paymentUrl);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể tạo mã VietQR. Vui lòng thử lại."
      );
    },
  });

  useEffect(() => {
    if (open) {
      setPaidDetected(false);
      setQrUrl(null);
      setCopiedContent(false);
      createUrlMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, orderId]);

  const pollQuery = useQuery({
    queryKey: ["me", "orders", "vietqr-poll", orderId],
    queryFn: () => accountApi.getOrderDetail(orderId),
    enabled: open && !paidDetected,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status !== undefined && status !== 0 && status !== 1) {
        return false;
      }
      return 4000;
    },
  });

  useEffect(() => {
    const status = pollQuery.data?.status;
    if (open && status !== undefined && status !== 0 && status !== 1 && !paidDetected) {
      setPaidDetected(true);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      toast.success("Thanh toán VietQR đã được xác nhận.");
    }
  }, [open, pollQuery.data?.status, paidDetected, orderId, queryClient]);

  const handleCopyTransferContent = async () => {
    try {
      await navigator.clipboard.writeText(transferContent);
      setCopiedContent(true);
      toast.success(`Đã sao chép nội dung chuyển khoản ${transferContent}.`);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedContent(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      toast.error("Không thể sao chép nội dung chuyển khoản.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Thanh toán VietQR"
        description={`Quét mã QR bằng ứng dụng ngân hàng để thanh toán đơn hàng #${orderNumber}.`}
      >
        {paidDetected ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle
              className="h-12 w-12 text-success"
              weight="fill"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-base font-bold text-foreground">
              Đã ghi nhận thanh toán
            </h3>
            <p className="price-text mt-1 text-sm text-foreground-muted">
              Đơn hàng #{orderNumber} đã chuyển sang trạng thái tiếp theo.
            </p>
            <Button className="mt-5" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col items-center rounded-md bg-surface-subtle p-5">
              {createUrlMutation.isPending ? (
                <Skeleton className="h-56 w-56 rounded-md" />
              ) : qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`Mã VietQR thanh toán đơn hàng ${orderNumber}`}
                  className="h-56 w-56 rounded-md border border-border bg-surface object-contain p-2"
                />
              ) : (
                <div className="flex h-56 w-56 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border bg-surface p-4 text-center text-foreground-subtle">
                  <QrCode className="h-8 w-8" aria-hidden="true" />
                  <span className="text-xs text-foreground-muted">
                    Không tải được mã QR thanh toán
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => createUrlMutation.mutate()}
                  >
                    <ArrowClockwise className="h-3.5 w-3.5" aria-hidden="true" />
                    Thử lại
                  </Button>
                </div>
              )}

              <div className="mt-4 w-full space-y-2 border-t border-border pt-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-foreground-muted">Số tiền cần thanh toán</span>
                  <span className="price-text font-bold text-primary">
                    {formatVND(totalMinor)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-foreground-muted">Nội dung chuyển khoản</span>
                  <div className="flex items-center gap-1.5">
                    <span className="price-text font-mono text-xs font-semibold text-foreground">
                      {transferContent}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label="Sao chép nội dung chuyển khoản"
                      onClick={() => void handleCopyTransferContent()}
                      className="h-7 px-2 text-xs"
                    >
                      {copiedContent ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                          Đã chép
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Chép
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-foreground-muted">
              <span className="inline-flex items-center gap-1.5">
                <SpinnerGap className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Đang tự động kiểm tra trạng thái thanh toán...
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Đóng
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
