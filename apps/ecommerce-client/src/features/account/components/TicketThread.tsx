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
import { ticketReplySchema, type TicketReplyFormValues } from "../schemas";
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

  const replyMutation = useMutation({
    mutationFn: (values: TicketReplyFormValues) =>
      accountApi.addTicketMessage(ticketId, { message: values.message }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({
        queryKey: queryKeys.account.ticketDetail(ticketId),
      });
      queryClient.invalidateQueries({ queryKey: ["me", "tickets"] });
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
      <div className="space-y-4 rounded-xl border border-border bg-surface p-6">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  const ticket = detailQuery.data;
  if (!ticket) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-foreground-muted">
        Không tìm thấy thông tin phiếu hỗ trợ.
      </div>
    );
  }

  const isClosed = ticket.status.toLowerCase() === "closed";

  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface">
      <div className="border-b border-border p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-foreground-muted">
                {ticket.ticketCode}
              </span>
              <StatusBadge meta={getTicketStatusMeta(ticket.status)} />
              <Badge variant="neutral">{ticket.category}</Badge>
            </div>
            <h2 className="mt-1.5 text-base font-semibold text-foreground">
              {ticket.subject}
            </h2>
          </div>

          {ticket.orderId && ticket.orderNumber && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/account/orders/${ticket.orderId}`}>
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Đơn #{ticket.orderNumber}
              </Link>
            </Button>
          )}
        </div>

        <p className="mt-2 text-xs text-foreground-subtle">
          Tạo lúc {formatDateTime(ticket.createdAt)}
          {ticket.resolvedAt ? ` · Giải quyết: ${formatDateTime(ticket.resolvedAt)}` : ""}
        </p>
      </div>

      {ticket.rmaRequests.length > 0 && (
        <div className="border-b border-border bg-surface-subtle/60 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <ArrowsClockwise className="h-4 w-4" aria-hidden="true" />
            Thông tin đổi trả (RMA)
          </div>
          {ticket.rmaRequests.map((rma) => (
            <div
              key={rma.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs"
            >
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">
                  {rma.productName || `Sản phẩm #${rma.orderItemId}`} ×{" "}
                  {rma.quantity}
                </p>
                <p className="text-foreground-muted">
                  Phương án: {formatResolutionAction(rma.resolutionAction)} · Lý
                  do: {rma.reason}
                </p>
              </div>
              <div className="text-right">
                <Badge variant="neutral">{rma.status}</Badge>
                {rma.refundAmountMinor > 0 && (
                  <p className="mt-1 font-medium text-foreground price-text">
                    Dự kiến: {formatVND(rma.refundAmountMinor)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="max-h-[420px] space-y-3 overflow-y-auto p-5">
        {ticket.messages.map((msg) => {
          const isCustomer = msg.senderType === "Customer";
          const isSystem = msg.senderType === "System";

          if (isSystem) {
            return (
              <div
                key={msg.id}
                className="rounded-lg border border-border bg-surface-subtle px-3.5 py-2 text-center text-xs text-foreground-muted"
              >
                <p>{msg.message}</p>
                <span className="mt-0.5 block text-[11px] text-foreground-subtle">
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
              <span className="text-[11px] text-foreground-subtle">
                {isCustomer ? "Bạn" : msg.senderName || "Nhân viên CSKH"} ·{" "}
                {formatDateTime(msg.createdAt)}
              </span>
              <div
                className={cn(
                  "max-w-[85%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap",
                  isCustomer
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-surface-subtle text-foreground"
                )}
              >
                {msg.message}
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border p-4">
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
