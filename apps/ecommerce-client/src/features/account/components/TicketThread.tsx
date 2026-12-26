import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PaperPlaneRight, Package, ArrowsClockwise } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { formatDateTime, formatVND, getTicketStatusMeta } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { accountApi } from "../api";
import { getRmaStatusMeta, getTicketCategoryLabel } from "../labels";
import { ticketReplySchema, type TicketReplyFormValues } from "../schemas";
import { QueryErrorState } from "./QueryErrorState";
import { StatusBadge } from "./StatusBadge";

export interface TicketThreadProps {
  ticketId: number;
}

function formatResolutionAction(action: string): string {
  switch (action) {
    case "Refund":
      return "Hoàn tiền";
    case "ExchangeNew":
      return "Đổi sản phẩm mới";
    case "StoreCredit":
      return "Quy đổi Credit";
    default:
      return action;
  }
}

export function TicketThread({ ticketId }: TicketThreadProps) {
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: queryKeys.account.ticketDetail(ticketId),
    queryFn: () => accountApi.getTicketDetail(ticketId),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TicketReplyFormValues>({
    resolver: zodResolver(ticketReplySchema),
    defaultValues: { message: "" },
  });

  useEffect(() => {
    reset({ message: "" });
  }, [ticketId, reset]);

  const replyMutation = useMutation({
    mutationFn: (values: TicketReplyFormValues) =>
      accountApi.addTicketMessage(ticketId, { message: values.message }),
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({
        queryKey: queryKeys.account.ticketDetail(ticketId),
      });
      void queryClient.invalidateQueries({ queryKey: ["me", "tickets"] });
      toast.success("Đã gửi phản hồi.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể gửi tin nhắn."
      );
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4 p-5">
        <Skeleton className="h-6 w-2/3 rounded-md" />
        <Skeleton className="h-4 w-1/3 rounded-md" />
        <Skeleton className="h-48 w-full rounded-md" />
      </div>
    );
  }

  if (detailQuery.isError) {
    return (
      <div className="p-4">
        <QueryErrorState
          title="Không thể tải nội dung phiếu hỗ trợ"
          onRetry={() => void detailQuery.refetch()}
          isRetrying={detailQuery.isFetching}
        />
      </div>
    );
  }

  const ticket = detailQuery.data;
  if (!ticket) {
    return (
      <div className="p-6 text-sm text-foreground-muted">
        Không tìm thấy thông tin phiếu hỗ trợ.
      </div>
    );
  }

  const isClosed = ticket.status.toLowerCase() === "closed";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="price-text font-mono text-xs font-medium text-foreground-muted">
                {ticket.ticketCode}
              </span>
              <StatusBadge meta={getTicketStatusMeta(ticket.status)} />
              <Badge variant="neutral">
                {getTicketCategoryLabel(ticket.category)}
              </Badge>
            </div>
            <h2 className="mt-1.5 text-base font-bold tracking-tight text-foreground sm:text-lg">
              {ticket.subject}
            </h2>
          </div>

          {ticket.orderId && ticket.orderNumber && (
            <Button variant="outline" size="sm" asChild>
              <Link
                to={`/account/orders/${ticket.orderId}`}
                className="price-text"
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Đơn #{ticket.orderNumber}
              </Link>
            </Button>
          )}
        </div>

        <p className="price-text mt-2 text-xs text-foreground-subtle">
          Tạo lúc {formatDateTime(ticket.createdAt)}
          {ticket.resolvedAt ? ` · Giải quyết: ${formatDateTime(ticket.resolvedAt)}` : ""}
        </p>
      </div>

      {ticket.rmaRequests.length > 0 && (
        <div className="space-y-2.5 border-b border-border bg-surface-subtle px-5 py-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <ArrowsClockwise className="h-4 w-4 text-primary" aria-hidden="true" />
            Thông tin đổi trả (RMA)
          </div>
          <div className="divide-y divide-border-subtle">
            {ticket.rmaRequests.map((rma) => (
              <div
                key={rma.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs first:pt-0 last:pb-0"
              >
                <div className="space-y-0.5">
                  <p className="price-text font-medium text-foreground">
                    {rma.productName || `Sản phẩm #${rma.orderItemId}`} ×{" "}
                    {rma.quantity}
                  </p>
                  <p className="text-foreground-muted">
                    Phương án: {formatResolutionAction(rma.resolutionAction)} · Lý
                    do: {rma.reason}
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge meta={getRmaStatusMeta(rma.status)} />
                  {rma.refundAmountMinor > 0 && (
                    <p className="price-text mt-1 font-semibold text-foreground">
                      Dự kiến: {formatVND(rma.refundAmountMinor)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4 lg:max-h-[420px]">
        {ticket.messages.map((msg) => {
          const isCustomer = msg.senderType === "Customer";
          const isSystem = msg.senderType === "System";

          if (isSystem) {
            return (
              <div
                key={msg.id}
                className="rounded-md bg-surface-subtle px-3.5 py-2 text-center text-xs text-foreground-muted"
              >
                <p>{msg.message}</p>
                <span className="price-text mt-0.5 block text-[11px] text-foreground-subtle">
                  {formatDateTime(msg.createdAt)}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col gap-1",
                isCustomer ? "items-end" : "items-start"
              )}
            >
              <span className="price-text text-[11px] text-foreground-subtle">
                {isCustomer ? "Bạn" : msg.senderName || "Nhân viên CSKH"} ·{" "}
                {formatDateTime(msg.createdAt)}
              </span>
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-wrap rounded-md px-4 py-2.5 text-sm",
                  isCustomer
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-subtle text-foreground"
                )}
              >
                {msg.message}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border px-5 py-4">
        {isClosed ? (
          <p className="text-center text-xs text-foreground-muted">
            Phiếu hỗ trợ này đã đóng. Nếu cần trợ giúp thêm, vui lòng tạo phiếu mới.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit((values) => replyMutation.mutate(values))}
            className="space-y-2.5"
          >
            <Textarea
              rows={2}
              aria-label="Nội dung phản hồi tới CSKH"
              placeholder="Nhập nội dung phản hồi tới CSKH..."
              {...register("message")}
            />
            {errors.message?.message && (
              <p className="text-xs text-danger" role="alert">
                {errors.message.message}
              </p>
            )}
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={replyMutation.isPending}
              >
                <PaperPlaneRight className="h-3.5 w-3.5" aria-hidden="true" />
                {replyMutation.isPending ? "Đang gửi..." : "Gửi phản hồi"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
