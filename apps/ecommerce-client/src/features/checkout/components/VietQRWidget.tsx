import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowSquareOut,
  Check,
  CheckCircle,
  Copy,
  QrCode,
  SpinnerGap,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react";
import { Badge, Button, Skeleton } from "@/components/ui";
import { formatVND } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useCreatePaymentUrl, useOrderPolling } from "../hooks";
import { ORDER_STATUS, PAYMENT_STATUS } from "../types";

interface VietQRWidgetProps {
  orderId: number;
  orderNumber: string;
  totalMinor: number;
}

interface ParsedVietQRDetails {
  isQrImage: boolean;
  bank: string | null;
  accountNumber: string | null;
  amount: number | null;
  description: string | null;
}

function parsePaymentUrl(paymentUrl: string): ParsedVietQRDetails {
  try {
    const parsed = new URL(paymentUrl);
    const isSePayQr =
      parsed.hostname.includes("qr.sepay.vn") ||
      parsed.pathname.endsWith("/img") ||
      /\.(png|jpg|jpeg|webp|svg)$/i.test(parsed.pathname);

    const bank = parsed.searchParams.get("bank");
    const accountNumber = parsed.searchParams.get("acc");
    const rawAmount = parsed.searchParams.get("amount");
    const parsedAmount = rawAmount ? Number(rawAmount) : null;
    const description = parsed.searchParams.get("des");

    return {
      isQrImage: isSePayQr,
      bank,
      accountNumber,
      amount: Number.isFinite(parsedAmount) ? parsedAmount : null,
      description,
    };
  } catch {
    return {
      isQrImage: false,
      bank: null,
      accountNumber: null,
      amount: null,
      description: null,
    };
  }
}

export function VietQRWidget({
  orderId,
  orderNumber,
  totalMinor,
}: VietQRWidgetProps) {
  const navigate = useNavigate();
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const requestedOrderIdRef = useRef<number | null>(null);

  const createPaymentMutation = useCreatePaymentUrl();
  const { data: orderDetail, refetch: refetchOrder } = useOrderPolling(
    orderId,
    Boolean(orderId)
  );

  useEffect(() => {
    if (!orderId || requestedOrderIdRef.current === orderId) return;
    requestedOrderIdRef.current = orderId;

    const returnUrl = `${window.location.origin}/payment-result?orderId=${orderId}`;
    createPaymentMutation
      .mutateAsync({ orderId, returnUrl })
      .then((res) => {
        if (res?.paymentUrl) {
          setPaymentUrl(res.paymentUrl);
        }
      })
      .catch(() => {
        // Error toast handled in hook
      });
  }, [orderId, createPaymentMutation]);

  const isPaid = useMemo(() => {
    if (!orderDetail) return false;
    if (
      orderDetail.status === ORDER_STATUS.Paid ||
      orderDetail.status === ORDER_STATUS.Processing ||
      orderDetail.status === ORDER_STATUS.Shipped ||
      orderDetail.status === ORDER_STATUS.Completed ||
      orderDetail.status === ORDER_STATUS.Delivered
    ) {
      return true;
    }
    return orderDetail.payments.some(
      (p) => p.status === PAYMENT_STATUS.Paid || p.status === PAYMENT_STATUS.Succeeded
    );
  }, [orderDetail]);

  const isCancelledOrFailed = useMemo(() => {
    if (!orderDetail) return false;
    if (
      orderDetail.status === ORDER_STATUS.Cancelled ||
      orderDetail.status === ORDER_STATUS.Refunded
    ) {
      return true;
    }
    return (
      orderDetail.payments.length > 0 &&
      orderDetail.payments.every((p) => p.status === PAYMENT_STATUS.Failed)
    );
  }, [orderDetail]);

  useEffect(() => {
    if (!isPaid) return;
    const timer = window.setTimeout(() => {
      navigate(`/payment-result?orderId=${orderId}&status=success`, {
        replace: true,
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [isPaid, navigate, orderId]);

  const parsedQr = useMemo(
    () => (paymentUrl ? parsePaymentUrl(paymentUrl) : null),
    [paymentUrl]
  );

  const transferNote = parsedQr?.description || `ORD${orderId}`;
  const displayAmount = parsedQr?.amount ?? orderDetail?.totalMinor ?? totalMinor;

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success("Đã sao chép vào bộ nhớ tạm.");
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      toast.error("Không thể sao chép tự động.");
    }
  };

  const handleRetryCreateUrl = () => {
    const returnUrl = `${window.location.origin}/payment-result?orderId=${orderId}`;
    createPaymentMutation
      .mutateAsync({ orderId, returnUrl })
      .then((res) => {
        if (res?.paymentUrl) {
          setPaymentUrl(res.paymentUrl);
        }
      })
      .catch(() => {
        // Handled by hook
      });
  };

  return (
    <div className="mobile-bleed-surface mx-auto w-full max-w-none p-4 sm:max-w-2xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="price-text text-xs font-medium text-foreground-muted">
            Đơn hàng #{orderNumber}
          </p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Thanh toán chuyển khoản VietQR
          </h1>
        </div>

        {isPaid ? (
          <Badge variant="success">
            <CheckCircle className="h-3.5 w-3.5" weight="fill" />
            Đã thanh toán
          </Badge>
        ) : isCancelledOrFailed ? (
          <Badge variant="danger">
            <XCircle className="h-3.5 w-3.5" weight="fill" />
            Thanh toán thất bại / Đã hủy
          </Badge>
        ) : (
          <Badge variant="warning">
            <SpinnerGap className="h-3.5 w-3.5 animate-spin" />
            Đang chờ thanh toán
          </Badge>
        )}
      </div>

      {isPaid ? (
        <div className="py-10 text-center">
          <CheckCircle
            className="mx-auto h-14 w-14 text-success"
            weight="fill"
          />
          <h2 className="mt-3 text-lg font-bold tracking-tight text-foreground">
            Thanh toán thành công
          </h2>
          <p className="price-text mt-1 text-sm text-foreground-muted">
            Hệ thống đã xác nhận giao dịch cho đơn hàng #{orderNumber}. Đang chuyển hướng...
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild>
              <Link to={`/payment-result?orderId=${orderId}&status=success`}>
                Xem kết quả thanh toán
              </Link>
            </Button>
          </div>
        </div>
      ) : isCancelledOrFailed ? (
        <div className="py-10 text-center">
          <XCircle className="mx-auto h-14 w-14 text-danger" weight="fill" />
          <h2 className="mt-3 text-lg font-bold tracking-tight text-foreground">
            Giao dịch chưa hoàn tất
          </h2>
          <p className="price-text mt-1 text-sm text-foreground-muted">
            Đơn hàng #{orderNumber} đã bị hủy hoặc thanh toán không thành công.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link to={`/account/orders/${orderId}`}>Xem chi tiết đơn hàng</Link>
            </Button>
            <Button asChild>
              <Link to="/catalog">Tiếp tục mua sắm</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr] md:items-start">
          <div className="flex flex-col items-center rounded-md border border-border bg-surface-subtle p-4">
            {createPaymentMutation.isPending ? (
              <Skeleton className="h-52 w-52 rounded-md" />
            ) : createPaymentMutation.isError || !paymentUrl ? (
              <div className="flex h-52 w-52 flex-col items-center justify-center gap-3 text-center">
                <WarningCircle className="h-8 w-8 text-danger" />
                <p className="text-xs text-foreground-muted">
                  Không tải được mã VietQR
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRetryCreateUrl}
                >
                  Thử lại
                </Button>
              </div>
            ) : parsedQr?.isQrImage ? (
              <img
                src={paymentUrl}
                alt={`Mã VietQR cho đơn hàng ${orderNumber}`}
                className="h-52 w-52 rounded-md border border-border bg-surface object-contain p-2"
              />
            ) : (
              <div className="flex h-52 w-52 flex-col items-center justify-center gap-3 text-center">
                <QrCode className="h-12 w-12 text-foreground" />
                <Button asChild size="sm">
                  <a href={paymentUrl} target="_blank" rel="noreferrer">
                    Mở trang thanh toán
                    <ArrowSquareOut className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            )}
            <p className="mt-3 text-center text-xs text-foreground-muted">
              Mở ứng dụng ngân hàng và quét mã QR để thanh toán tự động
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-3 rounded-md border border-border bg-surface-subtle p-4">
              {parsedQr?.bank ? (
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-foreground-muted">Ngân hàng</span>
                  <span className="font-semibold text-foreground">
                    {parsedQr.bank}
                  </span>
                </div>
              ) : null}

              {parsedQr?.accountNumber ? (
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-foreground-muted">Số tài khoản</span>
                  <div className="flex items-center gap-2">
                    <span className="price-text font-semibold text-foreground">
                      {parsedQr.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy("acc", parsedQr.accountNumber ?? "")
                      }
                      aria-label="Sao chép số tài khoản"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {copiedKey === "acc" ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-foreground-muted">Số tiền</span>
                <div className="flex items-center gap-2">
                  <span className="price-text text-base font-bold text-primary">
                    {formatVND(displayAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy("amount", String(displayAmount))
                    }
                    aria-label="Sao chép số tiền"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copiedKey === "amount" ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-foreground-muted">
                  Nội dung chuyển khoản
                </span>
                <div className="flex items-center gap-2">
                  <span className="price-text rounded-sm border border-border bg-surface px-2 py-0.5 text-xs font-bold text-foreground">
                    {transferNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy("des", transferNote)}
                    aria-label="Sao chép nội dung chuyển khoản"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copiedKey === "des" ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-border bg-surface-subtle px-3 py-2.5 text-xs text-foreground-muted">
              <SpinnerGap className="h-4 w-4 shrink-0 animate-spin text-primary" />
              <span className="price-text">
                Hệ thống đang tự động kiểm tra trạng thái thanh toán mỗi 5 giây. Vui lòng giữ nguyên nội dung chuyển khoản.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetchOrder()}
              >
                Kiểm tra ngay
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link to={`/account/orders/${orderId}`}>
                  Xem đơn hàng sau
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
