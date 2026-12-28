"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatCircleDots, PaperPlaneRight, Plus } from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TicketDto } from "@/features/account/types";

function TicketsContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") ?? "";
  const queryClient = useQueryClient();
  const { user } = useSession();

  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [replyText, setReplyText] = React.useState("");

  const [createOpen, setCreateOpen] = React.useState(Boolean(initialOrderId));
  const [subject, setSubject] = React.useState("");
  const [category, setCategory] = React.useState(
    initialOrderId ? "RMA" : "Order",
  );
  const [orderIdInput, setOrderIdInput] = React.useState(initialOrderId);
  const [message, setMessage] = React.useState("");
  const [rmaOrderItemId, setRmaOrderItemId] = React.useState("");
  const [rmaQty, setRmaQty] = React.useState("1");
  const [rmaResolution, setRmaResolution] = React.useState("Refund");

  const ticketsQuery = useQuery({
    queryKey: queryKeys.account.tickets(),
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<
        TicketDto[] | { items?: TicketDto[]; data?: TicketDto[] }
      >("/api/v1/me/tickets");
      const raw = res;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.items)) return raw.items;
      if (Array.isArray(raw?.data)) return raw.data;
      return [] as TicketDto[];
    },
  });

  const tickets = React.useMemo(
    () => ticketsQuery.data ?? [],
    [ticketsQuery.data],
  );

  React.useEffect(() => {
    if (tickets.length > 0 && selectedId === null) {
      setSelectedId(tickets[0].id);
    }
  }, [tickets, selectedId]);

  const detailQuery = useQuery({
    queryKey: ["account", "tickets", selectedId],
    enabled: Boolean(user) && selectedId !== null,
    queryFn: async () => {
      const res = await api.get<{ data?: TicketDto } & TicketDto>(
        `/api/v1/me/tickets/${selectedId}`,
      );
      return res?.data ?? res;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const orderIdNum = orderIdInput.trim() ? Number(orderIdInput) : null;
      const itemNum = rmaOrderItemId.trim() ? Number(rmaOrderItemId) : null;
      await api.post("/api/v1/me/tickets", {
        orderId: Number.isFinite(orderIdNum) ? orderIdNum : null,
        subject: subject.trim(),
        category,
        priority: "Normal",
        message: message.trim(),
        ...(category === "RMA" && itemNum
          ? {
              rmaItem: {
                orderItemId: itemNum,
                quantity: Math.max(1, Number(rmaQty) || 1),
                reason: message.trim(),
                resolutionAction: rmaResolution,
              },
            }
          : {}),
      });
    },
    onSuccess: () => {
      setCreateOpen(false);
      setSubject("");
      setMessage("");
      queryClient.invalidateQueries({ queryKey: queryKeys.account.tickets() });
      toast.success("Đã gửi yêu cầu hỗ trợ");
    },
    onError: () => {
      toast.error("Không thể tạo ticket, vui lòng kiểm tra lại thông tin.");
    },
  });

  const replyMutation = useMutation({
    mutationFn: async () => {
      if (!selectedId || !replyText.trim()) return;
      await api.post(`/api/v1/me/tickets/${selectedId}/messages`, {
        message: replyText.trim(),
      });
    },
    onSuccess: () => {
      setReplyText("");
      queryClient.invalidateQueries({
        queryKey: ["account", "tickets", selectedId],
      });
      toast.success("Đã gửi phản hồi");
    },
    onError: () => {
      toast.error("Không thể gửi tin nhắn.");
    },
  });

  const activeTicket = detailQuery.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ChatCircleDots size={20} weight="bold" className="text-primary" />
          <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">
            Hỗ trợ khách hàng & Đổi trả (RMA)
          </h1>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={15} weight="bold" />
          Tạo yêu cầu mới
        </Button>
      </div>

      {ticketsQuery.isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={<ChatCircleDots size={22} />}
          title="Chưa có yêu cầu hỗ trợ nào"
          description="Bạn có thể tạo ticket để hỏi về đơn hàng hoặc yêu cầu đổi trả (RMA)."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              Tạo yêu cầu đầu tiên
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr] lg:items-start">
          {/* Ticket List */}
          <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-surface">
            {tickets.map((t) => {
              const active = t.id === selectedId;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors ${
                      active ? "bg-primary-soft/60" : "hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="tabular-nums text-xs font-semibold text-fg-muted">
                        #{t.ticketCode ?? t.id}
                      </span>
                      <Badge tone="neutral">{t.status}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm font-bold text-fg">
                      {t.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] text-fg-muted">
                      {t.category} · {formatDateTime(t.createdAt)}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* 2-Way Thread */}
          <div className="rounded-2xl bg-surface p-5 sm:p-6">
            {detailQuery.isLoading || !activeTicket ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">
                      {activeTicket.subject}
                    </h2>
                    <p className="text-xs text-fg-muted">
                      Phân loại: {activeTicket.category}
                      {activeTicket.orderId
                        ? ` · Đơn #${activeTicket.orderId}`
                        : ""}
                    </p>
                  </div>
                  <Badge tone="primary">{activeTicket.status}</Badge>
                </div>

                <div className="mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
                  {(activeTicket.messages ?? []).map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-2xl px-4 py-3 text-sm ${
                        m.isStaff
                          ? "bg-primary-soft"
                          : "bg-surface-subtle"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-fg-muted">
                        <span className="font-bold text-fg">
                          {m.isStaff ? "Nhân viên CSKH" : m.senderName || "Bạn"}
                        </span>
                        <span>{formatDateTime(m.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-fg">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    replyMutation.mutate();
                  }}
                  className="mt-4 flex gap-2 border-t border-border pt-4"
                >
                  <Input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập tin nhắn phản hồi..."
                  />
                  <Button
                    type="submit"
                    disabled={replyMutation.isPending || !replyText.trim()}
                  >
                    <PaperPlaneRight size={16} weight="bold" />
                    Gửi
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Create Ticket / RMA Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi yêu cầu hỗ trợ / Đổi trả</DialogTitle>
            <DialogDescription>
              Đội ngũ CSKH sẽ phản hồi trực tiếp trong luồng hội thoại này.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="mt-4 space-y-3.5"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Loại yêu cầu
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Order">Hỏi đáp đơn hàng</SelectItem>
                  <SelectItem value="RMA">Yêu cầu Đổi / Trả hàng (RMA)</SelectItem>
                  <SelectItem value="Payment">Thanh toán & Hóa đơn</SelectItem>
                  <SelectItem value="Other">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">
                  Mã đơn hàng (nếu có)
                </label>
                <Input
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  placeholder="Ví dụ: 1024"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">
                  Tiêu đề *
                </label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Tóm tắt vấn đề"
                  required
                />
              </div>
            </div>

            {category === "RMA" && (
              <div className="grid gap-3 rounded-xl bg-surface-subtle p-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg-muted">
                    OrderItem ID
                  </label>
                  <Input
                    value={rmaOrderItemId}
                    onChange={(e) => setRmaOrderItemId(e.target.value)}
                    placeholder="ID sản phẩm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg-muted">
                    Số lượng
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={rmaQty}
                    onChange={(e) => setRmaQty(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg-muted">
                    Phương án
                  </label>
                  <Select
                    value={rmaResolution}
                    onValueChange={setRmaResolution}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Refund">Hoàn tiền</SelectItem>
                      <SelectItem value="Exchange">Đổi sản phẩm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Nội dung chi tiết *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mô tả chi tiết tình trạng đơn hàng hoặc sản phẩm..."
                required
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Đang gửi..." : "Gửi yêu cầu"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function TicketsPage() {
  return (
    <React.Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <TicketsContent />
    </React.Suspense>
  );
}
