import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChatCircleText, PaperPlaneTilt } from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import {
  getRmaActionLabel,
  getRmaStatusLabel,
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketPriorityTone,
  getTicketStatusLabel,
  getTicketStatusTone,
  ORDER_STATUS_META,
  ordersApi,
  TICKET_STATUS_LABELS,
  ticketsApi,
} from "@/features/orders";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StickyPageBar } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DetailPageSkeleton } from "@/components/ui/skeleton";

export function TicketDetailPage() {
  const { ticketId: rawId } = useParams<{ ticketId: string }>();
  const ticketId = Number(rawId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canManage = hasPermission(PERMISSIONS.Crm.ManageTickets);

  const [replyText, setReplyText] = React.useState("");
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const [assignAdminId, setAssignAdminId] = React.useState("");
  const [assignAdminLabel, setAssignAdminLabel] = React.useState("");
  const [adminSearch, setAdminSearch] = React.useState("");
  const [debouncedAdminSearch, setDebouncedAdminSearch] = React.useState("");
  const [orderModalOpen, setOrderModalOpen] = React.useState(false);
  const [selectedOrderId, setSelectedOrderId] = React.useState("");
  const [selectedOrderLabel, setSelectedOrderLabel] = React.useState("");
  const [orderSearch, setOrderSearch] = React.useState("");
  const [debouncedOrderSearch, setDebouncedOrderSearch] = React.useState("");
  const [rmaDrafts, setRmaDrafts] = React.useState<
    Record<
      number,
      {
        status: "Approved" | "Refunded" | "Rejected";
        amount: string;
        note: string;
        restockInventory?: boolean;
      }
    >
  >({});
  const [rmaErrors, setRmaErrors] = React.useState<Record<number, string>>({});
  const [pendingRmaId, setPendingRmaId] = React.useState<number | null>(null);
  const [confirmCloseOpen, setConfirmCloseOpen] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedAdminSearch(adminSearch.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [adminSearch]);

  React.useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedOrderSearch(orderSearch.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [orderSearch]);

  const adminUsersQuery = useQuery({
    queryKey: ["crm", "ticket-assign-users", debouncedAdminSearch],
    queryFn: () =>
      ticketsApi.listAssignees(debouncedAdminSearch || undefined),
    enabled: Number.isFinite(ticketId) && ticketId > 0 && canManage,
  });

  const customerOrdersQuery = useQuery({
    queryKey: ["crm", "ticket-customer-orders", ticketId, debouncedOrderSearch],
    queryFn: () =>
      ticketsApi.listCustomerOrders(ticketId, debouncedOrderSearch || undefined),
    enabled:
      Number.isFinite(ticketId) &&
      ticketId > 0 &&
      canManage &&
      orderModalOpen,
  });

  const detailQuery = useQuery({
    queryKey: ["crm", "ticket-detail", ticketId],
    queryFn: () => ticketsApi.getDetail(ticketId),
    enabled: Number.isFinite(ticketId) && ticketId > 0,
  });

  const linkedOrderId = detailQuery.data?.orderId ?? null;
  const orderDetailQuery = useQuery({
    queryKey: ["crm", "order-detail", linkedOrderId],
    queryFn: () => ordersApi.getDetail(linkedOrderId!),
    enabled: Boolean(linkedOrderId),
  });

  const messagesCount = detailQuery.data?.messages.length ?? 0;
  React.useEffect(() => {
    if (messagesCount > 0) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [messagesCount]);

  React.useEffect(() => {
    if (detailQuery.data) {
      setAssignAdminId(detailQuery.data.assignedAdminId ?? "");
      setAssignAdminLabel(detailQuery.data.assignedAdminName ?? "");
      setRmaDrafts((prev) => {
        const next = { ...prev };
        for (const rma of detailQuery.data!.rmaRequests) {
          if (!next[rma.id]) {
            next[rma.id] = {
              status: "Approved",
              amount: String(rma.refundAmountMinor || 0),
              note: "",
            };
          }
        }
        return next;
      });
    }
  }, [detailQuery.data]);

  const replyMutation = useMutation({
    mutationFn: () => ticketsApi.reply(ticketId, { message: replyText }),
    onSuccess: () => {
      toast("Đã gửi phản hồi", "success");
      setReplyText("");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "ticket-detail", ticketId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Gửi phản hồi thất bại",
        "error",
      ),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => ticketsApi.updateStatus(ticketId, status),
    onSuccess: (_data, status) => {
      toast("Đã cập nhật trạng thái ticket", "success");
      if (status === "Closed") setConfirmCloseOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "ticket-detail", ticketId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật trạng thái thất bại",
        "error",
      ),
  });

  const assignMutation = useMutation({
    mutationFn: () => ticketsApi.assign(ticketId, assignAdminId),
    onSuccess: () => {
      toast("Đã phân công nhân viên phụ trách", "success");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "ticket-detail", ticketId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Phân công nhân viên thất bại",
        "error",
      ),
  });

  const updateOrderMutation = useMutation({
    mutationFn: (nextOrderId: number | null) =>
      ticketsApi.updateOrder(ticketId, nextOrderId),
    onSuccess: (_data, nextOrderId) => {
      toast(
        nextOrderId ? "Đã liên kết đơn hàng với ticket" : "Đã gỡ liên kết đơn hàng",
        "success",
      );
      setOrderModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "ticket-detail", ticketId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Cập nhật đơn hàng liên kết thất bại",
        "error",
      ),
  });

  const approveRmaMutation = useMutation({
    mutationFn: (rmaId: number) => {
      const draft = rmaDrafts[rmaId] ?? {
        status: "Approved" as const,
        amount: "",
        note: "",
      };
      return ticketsApi.approveRma(ticketId, {
        rmaId,
        status: draft.status,
        refundAmountMinor: Number(draft.amount) || undefined,
        note: draft.note.trim() || undefined,
        restockInventory:
          draft.status !== "Rejected" && Boolean(draft.restockInventory),
      });
    },
    onSuccess: (_data, rmaId) => {
      toast("Đã xử lý yêu cầu RMA", "success");
      setPendingRmaId(null);
      setRmaErrors((prev) => {
        const next = { ...prev };
        delete next[rmaId];
        return next;
      });
      setRmaDrafts((prev) => ({
        ...prev,
        [rmaId]: {
          ...(prev[rmaId] ?? { status: "Approved", amount: "" }),
          note: "",
        },
      }));
      void queryClient.invalidateQueries({
        queryKey: ["crm", "ticket-detail", ticketId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lỗi xử lý RMA", "error"),
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/orders/tickets");
    }
  };

  if (detailQuery.isLoading) {
    return <DetailPageSkeleton />;
  }

  const validTicketId = Number.isFinite(ticketId) && ticketId > 0;
  const t = detailQuery.data;
  if (!validTicketId) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-foreground-subtle">
            Mã ticket không hợp lệ ({rawId}).
          </CardContent>
        </Card>
      </div>
    );
  }

  if (detailQuery.isError) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="text-sm font-medium text-danger">
              Không thể tải chi tiết ticket #{rawId}.
            </div>
            <p className="text-xs text-foreground-subtle">
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Lỗi kết nối máy chủ."}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void detailQuery.refetch()}
            >
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!t) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-foreground-subtle">
            Không tìm thấy ticket #{rawId}.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <StickyPageBar
        onBack={handleBack}
        title={`${t.ticketCode} — ${t.subject}`}
        badges={
          <>
            <Badge variant={getTicketStatusTone(t.status)}>
              {getTicketStatusLabel(t.status)}
            </Badge>
            <Badge variant={getTicketPriorityTone(t.priority)}>
              {getTicketPriorityLabel(t.priority)}
            </Badge>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8/12: Conversation & RMA */}
        <div className="space-y-5 lg:col-span-8">
          {t.rmaRequests.map((rma) => {
            const draft = rmaDrafts[rma.id] ?? {
              status: "Approved" as const,
              amount: String(rma.refundAmountMinor || 0),
              note: "",
            };
            const matchedOrderItem = orderDetailQuery.data?.items.find(
              (item) =>
                rma.productName &&
                item.productName.toLowerCase() === rma.productName.toLowerCase(),
            );
            const itemCap =
              matchedOrderItem?.lineTotalMinor ??
              (matchedOrderItem
                ? matchedOrderItem.unitPriceMinor * rma.quantity
                : null);
            const maxRefundableMinor =
              itemCap ?? orderDetailQuery.data?.totalMinor ?? null;

            const patchDraft = (
              patch: Partial<{
                status: "Approved" | "Refunded" | "Rejected";
                amount: string;
                note: string;
                restockInventory?: boolean;
              }>,
            ) => {
              setRmaDrafts((prev) => ({
                ...prev,
                [rma.id]: { ...draft, ...patch },
              }));
              if (rmaErrors[rma.id]) {
                setRmaErrors((prev) => {
                  const next = { ...prev };
                  delete next[rma.id];
                  return next;
                });
              }
            };

            const handleRequestRmaConfirm = () => {
              const parsed = Number(draft.amount);
              if (draft.status !== "Rejected") {
                if (draft.amount.trim() === "" || !Number.isFinite(parsed) || parsed < 0) {
                  setRmaErrors((prev) => ({
                    ...prev,
                    [rma.id]: "Số tiền hoàn phải là số không âm hợp lệ.",
                  }));
                  return;
                }
                if (
                  maxRefundableMinor !== null &&
                  maxRefundableMinor > 0 &&
                  parsed > maxRefundableMinor
                ) {
                  setRmaErrors((prev) => ({
                    ...prev,
                    [rma.id]: `Số tiền hoàn không được vượt quá giá trị tham chiếu (${formatCurrency(maxRefundableMinor)}).`,
                  }));
                  return;
                }
              }
              setRmaErrors((prev) => {
                const next = { ...prev };
                delete next[rma.id];
                return next;
              });
              setPendingRmaId(rma.id);
            };

            const isSettled =
              rma.status === "Refunded" || rma.status === "Rejected";

            if (isSettled) {
              return (
                <Card key={rma.id} className="border border-border-subtle">
                  <CardHeader>
                    <CardTitle className="text-foreground">
                      Biên nhận RMA #{rma.id} (
                      {getRmaActionLabel(rma.resolutionAction)})
                    </CardTitle>
                    <Badge
                      variant={
                        rma.status === "Refunded" ? "success" : "danger"
                      }
                    >
                      {getRmaStatusLabel(rma.status)}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="text-foreground">
                      {rma.productName ?? `Mục đơn #${rma.orderItemId}`} ×{" "}
                      {rma.quantity} · Lý do: {rma.reason}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle px-3.5 py-2.5">
                      <span className="text-foreground-muted">
                        Số tiền đã xử lý
                      </span>
                      <span className="font-mono font-semibold text-foreground tabular-nums">
                        {rma.status === "Rejected"
                          ? "0 ₫ (Đã từ chối)"
                          : formatCurrency(rma.refundAmountMinor || 0)}
                      </span>
                    </div>
                    {rma.processedAt && (
                      <div className="text-[11px] text-foreground-subtle">
                        Xử lý lúc {formatDateTime(rma.processedAt)} · Yêu cầu đã
                        được khóa để đảm bảo an toàn đối soát.
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            }

            return (
              <Card key={rma.id} className="border border-warning-border">
                <CardHeader>
                  <CardTitle className="text-warning">
                    Yêu cầu RMA #{rma.id} ({getRmaActionLabel(rma.resolutionAction)})
                  </CardTitle>
                  <Badge variant="neutral">{getRmaStatusLabel(rma.status)}</Badge>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="text-foreground">
                    {rma.productName ?? `Mục đơn #${rma.orderItemId}`} ×{" "}
                    {rma.quantity} · Lý do: {rma.reason}
                  </div>
                  <div className="text-foreground-muted">
                    Đề xuất hoàn ban đầu:{" "}
                    <span className="font-mono font-semibold text-foreground">
                      {formatCurrency(rma.refundAmountMinor || 0)}
                    </span>
                    {maxRefundableMinor !== null && maxRefundableMinor > 0 && (
                      <>
                        {" · "}Giới hạn tối đa:{" "}
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(maxRefundableMinor)}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor={`rma-status-${rma.id}`}>Quyết định xử lý</Label>
                      <Select
                        value={draft.status}
                        onValueChange={(val) =>
                          patchDraft({
                            status: val as "Approved" | "Refunded" | "Rejected",
                          })
                        }
                      >
                        <SelectTrigger
                          id={`rma-status-${rma.id}`}
                          className="bg-surface text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Approved">Đã duyệt</SelectItem>
                          <SelectItem value="Refunded">Đã hoàn tiền</SelectItem>
                          <SelectItem value="Rejected">Từ chối</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[11px] text-foreground-subtle">
                        &ldquo;Đã duyệt&rdquo; cho phép tiếp tục xử lý; &ldquo;Đã
                        hoàn tiền&rdquo; và &ldquo;Từ chối&rdquo; sẽ khóa biên
                        nhận.
                      </p>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`rma-amount-${rma.id}`}>
                        Số tiền hoàn (VNĐ)
                      </Label>
                      <Input
                        id={`rma-amount-${rma.id}`}
                        type="number"
                        min={0}
                        max={
                          maxRefundableMinor !== null && maxRefundableMinor > 0
                            ? maxRefundableMinor
                            : undefined
                        }
                        value={draft.amount}
                        onChange={(e) => patchDraft({ amount: e.target.value })}
                        placeholder="Số tiền hoàn (VNĐ)"
                        className="bg-surface font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`rma-note-${rma.id}`}>Ghi chú duyệt RMA</Label>
                    <Input
                      id={`rma-note-${rma.id}`}
                      value={draft.note}
                      onChange={(e) => patchDraft({ note: e.target.value })}
                      placeholder="Nhập lý do hoặc ghi chú xử lý..."
                      className="bg-surface text-xs"
                    />
                  </div>
                  {draft.status !== "Rejected" && (
                    <label
                      htmlFor={`rma-restock-${rma.id}`}
                      className="flex cursor-pointer items-center gap-2 rounded-lg bg-surface-subtle px-3 py-2 text-xs text-foreground"
                    >
                      <input
                        id={`rma-restock-${rma.id}`}
                        type="checkbox"
                        checked={Boolean(draft.restockInventory)}
                        onChange={(e) =>
                          patchDraft({ restockInventory: e.target.checked })
                        }
                        className="h-3.5 w-3.5 rounded accent-primary"
                      />
                      <span>
                        Hoàn {rma.quantity} sản phẩm vào tồn kho (Inventory)
                      </span>
                    </label>
                  )}
                  {rmaErrors[rma.id] && (
                    <p
                      role="alert"
                      className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-medium text-danger"
                    >
                      {rmaErrors[rma.id]}
                    </p>
                  )}
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={approveRmaMutation.isPending}
                    onClick={handleRequestRmaConfirm}
                  >
                    Xác nhận xử lý RMA
                  </Button>
                </CardContent>
              </Card>
            );
          })}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ChatCircleText
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                Hội thoại ({t.messages.length})
              </CardTitle>
              {t.status === "Closed" && (
                <Badge variant="neutral">Ticket đã đóng</Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-h-[460px] space-y-3 overflow-y-auto rounded-xl bg-surface-subtle/40 p-4">
                {t.messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-xs text-foreground-subtle">
                    <ChatCircleText
                      className="mb-2 h-7 w-7 opacity-40"
                      aria-hidden="true"
                    />
                    Chưa có tin nhắn nào trong hội thoại này.
                  </div>
                ) : (
                  t.messages.map((m) => {
                    if (m.senderType === "System") {
                      return (
                        <div key={m.id} className="flex justify-center py-1">
                          <div className="inline-flex max-w-[90%] flex-wrap items-center justify-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] text-foreground-muted">
                            <span className="break-words">{m.message}</span>
                            <span className="font-mono text-[10px] text-foreground-subtle">
                              · {formatDateTime(m.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    const isAgent = m.senderType === "Agent";
                    const initial = (m.senderName || (isAgent ? "A" : "K"))
                      .trim()
                      .charAt(0)
                      .toUpperCase();

                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-2 ${
                          isAgent ? "justify-end" : "justify-start"
                        }`}
                      >
                        {!isAgent && (
                          <div
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-semibold text-foreground-muted"
                          >
                            {initial}
                          </div>
                        )}
                        <div
                          className={`max-w-[85%] space-y-1 sm:max-w-[75%] ${
                            isAgent
                              ? "items-end text-right"
                              : "items-start text-left"
                          }`}
                        >
                          <div
                            className={`flex items-center gap-2 px-1 text-[11px] text-foreground-subtle ${
                              isAgent ? "justify-end" : "justify-start"
                            }`}
                          >
                            <span className="font-medium text-foreground-muted">
                              {m.senderName ||
                                (isAgent ? "Hỗ trợ viên" : "Khách hàng")}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums">
                              {formatDateTime(m.createdAt)}
                            </span>
                          </div>
                          <div
                            className={`rounded-xl px-3.5 py-2.5 text-left text-xs leading-relaxed ${
                              isAgent
                                ? "rounded-br-sm bg-primary-soft text-foreground"
                                : "rounded-bl-sm bg-surface text-foreground"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">
                              {m.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyText.trim() || replyMutation.isPending) return;
                  replyMutation.mutate();
                }}
                className="rounded-xl bg-surface-subtle p-3 focus-within:ring-2 focus-within:ring-ring/40"
              >
                <Textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      if (replyText.trim() && !replyMutation.isPending) {
                        replyMutation.mutate();
                      }
                    }
                  }}
                  placeholder={
                    t.status === "Closed"
                      ? "Ticket đã đóng — nhập phản hồi nếu muốn nhắn thêm..."
                      : "Nhập phản hồi gửi khách hàng..."
                  }
                  className="min-h-[68px] resize-none bg-transparent p-1 focus-visible:bg-transparent focus-visible:ring-0"
                />
                <div className="mt-2 flex items-center justify-between gap-2 pt-1">
                  <span className="hidden text-[11px] text-foreground-subtle sm:inline">
                    Nhấn{" "}
                    <kbd className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[10px]">
                      Ctrl
                    </kbd>{" "}
                    +{" "}
                    <kbd className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[10px]">
                      Enter
                    </kbd>{" "}
                    để gửi nhanh
                  </span>
                  <Button
                    type="submit"
                    variant="cta"
                    size="sm"
                    className="ml-auto"
                    disabled={!replyText.trim() || replyMutation.isPending}
                  >
                    <PaperPlaneTilt className="h-3.5 w-3.5" aria-hidden="true" />
                    {replyMutation.isPending ? "Đang gửi..." : "Gửi phản hồi"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right 4/12 Sticky Sidebar */}
        <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-16 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Xử lý & Phân công</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-detail-status">Trạng thái</Label>
                <Select
                  value={t.status}
                  disabled={!canManage || statusMutation.isPending}
                  onValueChange={(val) => {
                    if (val === "Closed" && t.status !== "Closed") {
                      setConfirmCloseOpen(true);
                      return;
                    }
                    statusMutation.mutate(val);
                  }}
                >
                  <SelectTrigger id="ticket-detail-status" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TICKET_STATUS_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ticket-assign-admin">Nhân viên phụ trách</Label>
                {canManage ? (
                  <div className="flex gap-1.5">
                    <Combobox
                      id="ticket-assign-admin"
                      value={assignAdminId}
                      selectedLabel={assignAdminLabel}
                      onChange={(val, opt) => {
                        setAssignAdminId(val);
                        setAssignAdminLabel(opt?.label ?? "");
                      }}
                      searchValue={adminSearch}
                      onSearchChange={setAdminSearch}
                      isLoading={adminUsersQuery.isFetching}
                      placeholder="Chọn nhân viên..."
                      searchPlaceholder="Tìm tên hoặc email nhân viên..."
                      options={(adminUsersQuery.data ?? []).map((u) => ({
                        value: u.id,
                        label: u.fullName || u.email,
                        description: `${u.email}${u.roles.length > 0 ? ` · ${u.roles.join(", ")}` : ""}`,
                      }))}
                      className="flex-1 text-xs"
                    />
                    <Button
                      size="md"
                      variant="outline"
                      disabled={
                        !assignAdminId.trim() ||
                        assignAdminId === (t.assignedAdminId ?? "") ||
                        assignMutation.isPending
                      }
                      onClick={() => {
                        if (assignAdminId.trim()) assignMutation.mutate();
                      }}
                    >
                      {assignMutation.isPending ? "..." : "Giao"}
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg bg-surface-subtle px-3 py-2 text-xs text-foreground">
                    {t.assignedAdminName ?? "Chưa phân công"}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin liên quan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-xl bg-surface-subtle p-3">
                <div className="text-foreground-subtle">Khách hàng</div>
                {t.userId ? (
                  <Link
                    to={`/customers/list/${t.userId}`}
                    className="mt-0.5 block font-medium text-primary hover:underline"
                  >
                    {t.customerName ?? t.customerEmail ?? t.userId}
                  </Link>
                ) : (
                  <div className="mt-0.5 font-medium text-foreground">
                    {t.customerName ?? t.customerEmail ?? "—"}
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-surface-subtle p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-foreground-subtle">Đơn hàng liên kết</div>
                  {canManage &&
                    (t.rmaRequests.length === 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[11px] text-primary-ink"
                        onClick={() => {
                          setSelectedOrderId(t.orderId ? String(t.orderId) : "");
                          setSelectedOrderLabel(
                            t.orderNumber ?? (t.orderId ? `Đơn #${t.orderId}` : ""),
                          );
                          setOrderSearch("");
                          setOrderModalOpen(true);
                        }}
                      >
                        {t.orderId ? "Đổi đơn" : "Gắn đơn"}
                      </Button>
                    ) : (
                      <span className="text-[11px] text-foreground-subtle">
                        Đã khóa (có RMA)
                      </span>
                    ))}
                </div>
                {t.orderId ? (
                  <Link
                    to={`/orders/list/${t.orderId}`}
                    className="mt-0.5 block font-mono font-semibold text-primary hover:underline"
                  >
                    {t.orderNumber ?? `Đơn #${t.orderId}`}
                  </Link>
                ) : (
                  <div className="mt-0.5 text-foreground-muted">
                    Không gắn đơn
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-surface-subtle p-3">
                <div className="text-foreground-subtle">Phân loại</div>
                <div className="mt-0.5 font-medium text-foreground">
                  {getTicketCategoryLabel(t.category)}
                </div>
              </div>
              <div className="rounded-xl bg-surface-subtle p-3">
                <div className="text-foreground-subtle">Thời gian tạo</div>
                <div className="mt-0.5 font-mono text-foreground tabular-nums">
                  {formatDateTime(t.createdAt)}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirm RMA financial mutation */}
      <Dialog
        open={pendingRmaId !== null}
        onOpenChange={(next) => {
          if (!next && !approveRmaMutation.isPending) setPendingRmaId(null);
        }}
      >
        <DialogContent title="Xác nhận xử lý yêu cầu RMA">
          {(() => {
            const targetRma = t.rmaRequests.find((r) => r.id === pendingRmaId);
            const draft = pendingRmaId !== null ? rmaDrafts[pendingRmaId] : undefined;
            if (!targetRma || !draft) return null;
            return (
              <div className="space-y-4 text-sm">
                <p className="text-foreground-muted">
                  Bạn sắp cập nhật yêu cầu{" "}
                  <span className="font-semibold text-foreground">
                    RMA #{targetRma.id}
                  </span>{" "}
                  ({targetRma.productName ?? `Mục đơn #${targetRma.orderItemId}`} ×{" "}
                  {targetRma.quantity}).
                </p>
                <div className="space-y-2 rounded-xl bg-surface-subtle p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground-subtle">Trạng thái mới</span>
                    <span className="font-semibold text-foreground">
                      {getRmaStatusLabel(draft.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground-subtle">Số tiền hoàn</span>
                    <span className="font-mono font-semibold text-foreground">
                      {draft.status === "Rejected"
                        ? "0 ₫ (Từ chối)"
                        : formatCurrency(Number(draft.amount) || 0)}
                    </span>
                  </div>
                  {draft.note.trim() && (
                    <div className="pt-1 text-foreground-muted">
                      Ghi chú: {draft.note.trim()}
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    disabled={approveRmaMutation.isPending}
                    onClick={() => setPendingRmaId(null)}
                  >
                    Kiểm tra lại
                  </Button>
                  <Button
                    variant={draft.status === "Rejected" ? "danger" : "cta"}
                    disabled={approveRmaMutation.isPending}
                    onClick={() => approveRmaMutation.mutate(targetRma.id)}
                  >
                    {approveRmaMutation.isPending
                      ? "Đang xử lý..."
                      : "Xác nhận thực hiện"}
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Confirm ticket closure */}
      <Dialog
        open={confirmCloseOpen}
        onOpenChange={(next) => {
          if (!next && !statusMutation.isPending) setConfirmCloseOpen(false);
        }}
      >
        <DialogContent title="Xác nhận đóng ticket">
          <div className="space-y-4 text-sm">
            <p className="text-foreground-muted">
              Bạn có chắc muốn chuyển ticket{" "}
              <span className="font-mono font-semibold text-foreground">
                {t.ticketCode}
              </span>{" "}
              sang trạng thái <strong className="text-foreground">Đã đóng</strong>?
            </p>
              <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={statusMutation.isPending}
                onClick={() => setConfirmCloseOpen(false)}
              >
                Hủy
              </Button>
              <Button
                variant="primary"
                disabled={statusMutation.isPending}
                onClick={() => statusMutation.mutate("Closed")}
              >
                {statusMutation.isPending ? "Đang đóng..." : "Đóng ticket"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Link / Change Order Dialog */}
      <Dialog
        open={orderModalOpen}
        onOpenChange={(next) => {
          if (!next && !updateOrderMutation.isPending) setOrderModalOpen(false);
        }}
      >
        <DialogContent
          title={t.orderId ? "Đổi đơn hàng liên kết" : "Gắn đơn hàng vào ticket"}
          description="Chỉ hiển thị các đơn hàng thuộc về khách hàng của ticket này."
          className="max-w-md"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ticket-link-order-picker">Chọn đơn hàng</Label>
              <Combobox
                id="ticket-link-order-picker"
                portaled={false}
                allowClear
                value={selectedOrderId}
                selectedLabel={selectedOrderLabel}
                onChange={(val, opt) => {
                  setSelectedOrderId(val);
                  setSelectedOrderLabel(opt?.label ?? "");
                }}
                searchValue={orderSearch}
                onSearchChange={setOrderSearch}
                isLoading={customerOrdersQuery.isFetching}
                placeholder="Chọn đơn hàng của khách..."
                searchPlaceholder="Tìm theo mã đơn ORD-..."
                emptyMessage="Khách hàng chưa có đơn hàng phù hợp."
                options={(customerOrdersQuery.data ?? []).map((o) => {
                  const statusMeta = ORDER_STATUS_META[o.status];
                  return {
                    value: String(o.orderId),
                    label: o.orderNumber,
                    description: `${statusMeta?.label ?? `Trạng thái ${o.status}`} · ${formatCurrency(o.totalMinor ?? 0)}`,
                  };
                })}
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              {t.orderId ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-bg"
                  disabled={updateOrderMutation.isPending}
                  onClick={() => updateOrderMutation.mutate(null)}
                >
                  Gỡ liên kết
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={updateOrderMutation.isPending}
                  onClick={() => setOrderModalOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="cta"
                  disabled={
                    updateOrderMutation.isPending ||
                    !selectedOrderId ||
                    selectedOrderId === String(t.orderId ?? "")
                  }
                  onClick={() =>
                    updateOrderMutation.mutate(
                      selectedOrderId ? Number(selectedOrderId) : null,
                    )
                  }
                >
                  {updateOrderMutation.isPending ? "Đang lưu..." : "Lưu liên kết"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
