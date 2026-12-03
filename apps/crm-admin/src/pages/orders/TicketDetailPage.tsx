import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChatCircleText, PaperPlaneTilt } from "@phosphor-icons/react";
import { ticketsApi } from "@/features/orders";
import { usersApi } from "@/features/customers";
import { formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StickyPageBar } from "@/components/ui/page-header";

export function TicketDetailPage() {
  const { ticketId: rawId } = useParams<{ ticketId: string }>();
  const ticketId = Number(rawId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [replyText, setReplyText] = React.useState("");
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const [assignAdminId, setAssignAdminId] = React.useState("");
  const [assignAdminLabel, setAssignAdminLabel] = React.useState("");
  const [adminSearch, setAdminSearch] = React.useState("");
  const [debouncedAdminSearch, setDebouncedAdminSearch] = React.useState("");
  const [rmaDrafts, setRmaDrafts] = React.useState<
    Record<
      number,
      { status: "Approved" | "Refunded" | "Rejected"; amount: string; note: string }
    >
  >({});

  React.useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedAdminSearch(adminSearch.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [adminSearch]);

  const adminUsersQuery = useQuery({
    queryKey: ["crm", "ticket-assign-users", debouncedAdminSearch],
    queryFn: () =>
      usersApi.list({
        page: 1,
        size: 15,
        search: debouncedAdminSearch || undefined,
      }),
    enabled: Number.isFinite(ticketId) && ticketId > 0,
  });

  const detailQuery = useQuery({
    queryKey: ["crm", "ticket-detail", ticketId],
    queryFn: () => ticketsApi.getDetail(ticketId),
    enabled: Number.isFinite(ticketId) && ticketId > 0,
  });

  const messagesCount = detailQuery.data?.messages.length ?? 0;
  React.useEffect(() => {
    if (messagesCount > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
      toast("Đã gửi phản hồi");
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
    onSuccess: () => {
      toast("Đã cập nhật trạng thái ticket");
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
      toast("Đã phân công nhân viên phụ trách");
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
      });
    },
    onSuccess: (_data, rmaId) => {
      toast("Đã xử lý yêu cầu RMA");
      setRmaDrafts((prev) => ({
        ...prev,
        [rmaId]: { ...(prev[rmaId] ?? { status: "Approved", amount: "" }), note: "" },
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
    return (
      <div className="space-y-5">
        <div className="h-9 w-48 animate-pulse rounded-md bg-surface-subtle" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-lg border border-border bg-surface lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
        </div>
      </div>
    );
  }

  const t = detailQuery.data;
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
      {/* Header */}
      <StickyPageBar
        onBack={handleBack}
        title={`${t.ticketCode} — ${t.subject}`}
        badges={
          <>
            <Badge variant="primary">{t.status}</Badge>
            <Badge variant="neutral">{t.priority}</Badge>
          </>
        }
        subtitle={`${t.customerName ?? t.customerEmail ?? "Khách hàng"} · Tạo lúc ${formatDateTime(t.createdAt)}`}
      />

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2/3: Conversation & RMA */}
        <div className="space-y-6 lg:col-span-2">
          {t.rmaRequests.map((rma) => {
            const draft = rmaDrafts[rma.id] ?? {
              status: "Approved" as const,
              amount: String(rma.refundAmountMinor || 0),
              note: "",
            };
            const patchDraft = (
              patch: Partial<{
                status: "Approved" | "Refunded" | "Rejected";
                amount: string;
                note: string;
              }>,
            ) =>
              setRmaDrafts((prev) => ({
                ...prev,
                [rma.id]: { ...draft, ...patch },
              }));
            return (
              <Card key={rma.id} className="border-warning-border bg-warning-bg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-warning">
                      Yêu cầu RMA #{rma.id} ({rma.resolutionAction})
                    </CardTitle>
                    <Badge variant="neutral">{rma.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="text-foreground">
                    {rma.productName ?? `OrderItem #${rma.orderItemId}`} ×{" "}
                    {rma.quantity} · Lý do: {rma.reason}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <Select
                      value={draft.status}
                      onValueChange={(val) =>
                        patchDraft({
                          status: val as "Approved" | "Refunded" | "Rejected",
                        })
                      }
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Approved">Approved (Duyệt)</SelectItem>
                        <SelectItem value="Refunded">Refunded (Đã hoàn tiền)</SelectItem>
                        <SelectItem value="Rejected">Rejected (Từ chối)</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      value={draft.amount}
                      onChange={(e) => patchDraft({ amount: e.target.value })}
                      placeholder="Số tiền hoàn (VNĐ)"
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                  <Input
                    value={draft.note}
                    onChange={(e) => patchDraft({ note: e.target.value })}
                    placeholder="Ghi chú duyệt RMA..."
                    className="h-9 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={approveRmaMutation.isPending}
                    onClick={() => approveRmaMutation.mutate(rma.id)}
                  >
                    Xác nhận xử lý RMA
                  </Button>
                </CardContent>
              </Card>
            );
          })}

          <Card>
            <CardHeader className="border-b border-border-subtle pb-3">
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <ChatCircleText
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  Hội thoại ({t.messages.length})
                </span>
                {t.status === "Closed" && (
                  <Badge variant="neutral">Ticket đã đóng</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[460px] space-y-3 overflow-y-auto px-4 py-4">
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
                          <div className="inline-flex max-w-[90%] flex-wrap items-center justify-center gap-1.5 rounded-pill border border-border-subtle bg-surface-subtle px-3 py-1 text-[11px] text-foreground-muted">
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
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-[11px] font-semibold text-foreground-muted"
                          >
                            {initial}
                          </div>
                        )}
                        <div
                          className={`max-w-[85%] space-y-1 sm:max-w-[75%] ${
                            isAgent ? "items-end text-right" : "items-start text-left"
                          }`}
                        >
                          <div
                            className={`flex items-center gap-2 px-1 text-[11px] text-foreground-subtle ${
                              isAgent ? "justify-end" : "justify-start"
                            }`}
                          >
                            <span className="font-medium text-foreground-muted">
                              {m.senderName || (isAgent ? "Hỗ trợ viên" : "Khách hàng")}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums">
                              {formatDateTime(m.createdAt)}
                            </span>
                          </div>
                          <div
                            className={`rounded-lg px-3.5 py-2.5 text-left text-xs leading-relaxed ${
                              isAgent
                                ? "rounded-br-sm bg-primary text-primary-foreground"
                                : "rounded-bl-sm border border-border bg-surface-subtle text-foreground"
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
                className="border-t border-border-subtle bg-surface-subtle/40 p-3.5"
              >
                <div className="rounded-lg border border-border-strong bg-surface p-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-ring">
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
                    className="min-h-[68px] resize-none border-0 bg-transparent p-1.5 shadow-none focus-visible:ring-0"
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
                    <span className="hidden text-[11px] text-foreground-subtle sm:inline">
                      Nhấn{" "}
                      <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px]">
                        Ctrl
                      </kbd>{" "}
                      +{" "}
                      <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px]">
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
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right 1/3 Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Xử lý & Phân công</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Trạng thái
                </label>
                <Select
                  value={t.status}
                  onValueChange={(val) => statusMutation.mutate(val)}
                >
                  <SelectTrigger className="h-9 w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="InProgress">InProgress</SelectItem>
                    <SelectItem value="WaitingCustomer">WaitingCustomer</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground-muted">
                  Nhân viên phụ trách
                </label>
                <div className="flex gap-1.5">
                  <Combobox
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
                    options={(adminUsersQuery.data?.items ?? []).map((u) => ({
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
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin liên quan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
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
              <div>
                <div className="text-foreground-subtle">Đơn hàng liên kết</div>
                {t.orderId ? (
                  <Link
                    to={`/orders/list/${t.orderId}`}
                    className="mt-0.5 block font-mono font-semibold text-primary hover:underline"
                  >
                    {t.orderNumber ?? `Đơn #${t.orderId}`}
                  </Link>
                ) : (
                  <div className="mt-0.5 text-foreground-muted">Không gắn đơn</div>
                )}
              </div>
              <div>
                <div className="text-foreground-subtle">Phân loại</div>
                <div className="mt-0.5 font-medium text-foreground">
                  {t.category}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
