import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";
import type { OrderStatusPipelineDto } from "../api";

export interface OrderPipelineCardProps {
  pipeline?: OrderStatusPipelineDto | null;
  isLoading: boolean;
}

const STAGES = [
  {
    key: "awaitingPayment" as const,
    label: "Chờ thanh toán",
    statusParam: "1",
    barClass: "bg-warning/65",
    dotClass: "bg-warning/65",
  },
  {
    key: "pending" as const,
    label: "Chờ xác nhận",
    statusParam: "0",
    barClass: "bg-warning",
    dotClass: "bg-warning",
  },
  {
    key: "processing" as const,
    label: "Đang xử lý",
    statusParam: "3",
    barClass: "bg-primary",
    dotClass: "bg-primary",
  },
  {
    key: "shipped" as const,
    label: "Đang giao",
    statusParam: "4",
    barClass: "bg-info",
    dotClass: "bg-info",
  },
  {
    key: "completed" as const,
    label: "Hoàn tất",
    statusParam: "5",
    barClass: "bg-success",
    dotClass: "bg-success",
  },
  {
    key: "cancelled" as const,
    label: "Đã hủy / Hoàn",
    statusParam: "6",
    barClass: "bg-danger",
    dotClass: "bg-danger",
  },
] as const;

export function OrderPipelineCard({
  pipeline,
  isLoading,
}: OrderPipelineCardProps) {
  const total = pipeline
    ? pipeline.awaitingPayment +
      pipeline.pending +
      pipeline.processing +
      pipeline.shipped +
      pipeline.completed +
      pipeline.cancelled
    : 0;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Phễu xử lý đơn hàng trong kỳ</CardTitle>
          <CardDescription>
            Tỷ lệ phân bổ trạng thái đơn hàng — nhấn vào từng chặng để lọc nhanh
            danh sách đơn
          </CardDescription>
        </div>
        {!isLoading && (
          <span className="font-mono text-xs font-medium text-foreground-muted tabular-nums">
            Tổng: {formatNumber(total)} đơn
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-3 w-full rounded-full" />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-subtle">
              {total > 0 &&
                STAGES.map((stage) => {
                  const count = pipeline?.[stage.key] ?? 0;
                  if (count <= 0) return null;
                  const pct = (count / total) * 100;
                  return (
                    <div
                      key={stage.key}
                      title={`${stage.label}: ${formatNumber(count)} (${pct.toFixed(1)}%)`}
                      className={`${stage.barClass} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  );
                })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {STAGES.map((stage) => {
                const count = pipeline?.[stage.key] ?? 0;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <Link
                    key={stage.key}
                    to={`/orders/list?status=${stage.statusParam}`}
                    className="rounded-xl bg-surface-subtle px-3.5 py-2.5 transition-colors hover:bg-surface-hover"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground-muted">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${stage.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{stage.label}</span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-1">
                      <span className="font-mono text-base font-bold tabular-nums text-foreground">
                        {formatNumber(count)}
                      </span>
                      <span className="font-mono text-[11px] text-foreground-subtle tabular-nums">
                        {pct}%
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
