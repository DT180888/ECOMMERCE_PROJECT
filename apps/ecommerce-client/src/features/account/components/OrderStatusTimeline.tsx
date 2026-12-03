import {
  CheckCircle,
  Clock,
  CreditCard,
  Package,
  Truck,
  XCircle,
  ArrowCounterClockwise,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";

export interface OrderStatusTimelineProps {
  status: number;
  createdAt: string;
  paidAt?: string | null;
  completedAt?: string | null;
}

interface TimelineStep {
  key: string;
  label: string;
  minRank: number;
  icon: typeof Clock;
  timestamp?: string | null;
}

/**
 * Maps OrderStatus (0..8) to a linear progression rank:
 * 0/1 (Pending/AwaitingPayment) -> rank 0
 * 2 (Paid) -> rank 1
 * 3 (Processing) -> rank 2
 * 4 (Shipped) -> rank 3
 * 8 (Delivered) -> rank 4
 * 5 (Completed) -> rank 5
 */
function getOrderProgressRank(status: number): number {
  switch (status) {
    case 0:
    case 1:
      return 0;
    case 2:
      return 1;
    case 3:
      return 2;
    case 4:
      return 3;
    case 8:
      return 4;
    case 5:
      return 5;
    default:
      return -1;
  }
}

export function OrderStatusTimeline({
  status,
  createdAt,
  paidAt,
  completedAt,
}: OrderStatusTimelineProps) {
  if (status === 6 || status === 7) {
    const isCancelled = status === 6;
    const Icon = isCancelled ? XCircle : ArrowCounterClockwise;
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-subtle px-4 py-3.5">
        <Icon
          className={cn(
            "h-5 w-5 shrink-0",
            isCancelled ? "text-danger" : "text-foreground-muted"
          )}
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-medium text-foreground">
            {isCancelled ? "Đơn hàng đã bị hủy" : "Đơn hàng đã được hoàn tiền"}
          </p>
          <p className="text-xs text-foreground-muted">
            Tạo lúc {formatDateTime(createdAt)}
          </p>
        </div>
      </div>
    );
  }

  const currentRank = getOrderProgressRank(status);

  const steps: TimelineStep[] = [
    {
      key: "created",
      label: "Đặt hàng",
      minRank: 0,
      icon: Clock,
      timestamp: createdAt,
    },
    {
      key: "paid",
      label: "Thanh toán",
      minRank: 1,
      icon: CreditCard,
      timestamp: paidAt,
    },
    {
      key: "processing",
      label: "Chuẩn bị hàng",
      minRank: 2,
      icon: Package,
    },
    {
      key: "shipped",
      label: "Đang giao",
      minRank: 3,
      icon: Truck,
    },
    {
      key: "completed",
      label: "Hoàn tất",
      minRank: 4,
      icon: CheckCircle,
      timestamp: completedAt,
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const reached = currentRank >= step.minRank;
          const isCurrent =
            currentRank === step.minRank ||
            (step.minRank === 4 && currentRank >= 4);

          return (
            <div key={step.key} className="relative flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                    reached
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface-subtle text-foreground-subtle"
                  )}
                >
                  <Icon
                    className="h-4 w-4"
                    weight={isCurrent ? "fill" : "regular"}
                    aria-hidden="true"
                  />
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "hidden h-px flex-1 sm:block",
                      currentRank > step.minRank ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>
              <div>
                <p
                  className={cn(
                    "text-xs font-medium",
                    reached ? "text-foreground" : "text-foreground-subtle"
                  )}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <p className="mt-0.5 text-[11px] text-foreground-subtle">
                    {formatDateTime(step.timestamp)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
