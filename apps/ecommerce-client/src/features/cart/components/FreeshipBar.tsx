import { Truck } from "@phosphor-icons/react";
import { FREE_SHIPPING_THRESHOLD_MINOR, formatVND } from "@/lib/format";
import { cn } from "@/lib/cn";

export interface FreeshipBarProps {
  subtotalMinor: number;
  className?: string;
}

export function FreeshipBar({ subtotalMinor, className }: FreeshipBarProps) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_MINOR - subtotalMinor);
  const progress = Math.min(
    100,
    Math.round((subtotalMinor / FREE_SHIPPING_THRESHOLD_MINOR) * 100)
  );

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2 text-xs text-foreground">
        <Truck className="h-4 w-4 shrink-0 text-primary" />
        {remaining === 0 ? (
          <span>
            Đơn hàng đã đủ điều kiện{" "}
            <strong className="font-semibold text-primary">
              miễn phí vận chuyển
            </strong>
          </span>
        ) : (
          <span>
            Mua thêm{" "}
            <strong className="price-text font-semibold text-primary">
              {formatVND(remaining)}
            </strong>{" "}
            để được miễn phí vận chuyển
          </span>
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-pill bg-border">
        <div
          className="h-full rounded-pill bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
