import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  MessageSquare, 
  Plus, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  Package, 
  FileText,
  RotateCcw,
  Sparkles
} from "lucide-react";
import { 
  useMyTickets, 
  useMyTicketDetail, 
  useCreateMyTicket, 
  useSendTicketMessage 
} from "@hooks/useCrmPortal";
import { useMyOrders, useOrderDetail } from "@hooks/useOrder";
import { Button, Input, TextArea, Skeleton, useToast } from "@my-project/ui";
import type { TicketSummaryDto } from "@my-project/api";

const formatDateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }) : "-";

const getCategoryBadge = (category: string) => {
  switch (category.toLowerCase()) {
    case "returnrefund":
    case "rma":
      return { label: "Đổi trả / Hoàn tiền", color: "text-amber-500 bg-amber-500/10 border-amber-500/20", icon: RotateCcw };
    case "defectiveitem":
    case "complaint":
      return { label: "Sản phẩm lỗi", color: "text-error bg-error/10 border-error/20", icon: AlertCircle };
    case "orderissue":
      return { label: "Vấn đề đơn hàng", color: "text-primary bg-primary/10 border-primary/20", icon: Package };
    case "generalinquiry":
    case "inquiry":
      return { label: "Tư vấn chung", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20", icon: MessageSquare };
    default:
      return { label: "Hỗ trợ chung", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20", icon: FileText };
  }
};

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case "open":
      return { label: "Mới tiếp nhận", color: "text-primary bg-primary/10 border-primary/20" };
    case "inprogress":
      return { label: "Đang xử lý", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" };
    case "waitingcustomer":
    case "waitingoncustomer":
      return { label: "Chờ bạn phản hồi", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
    case "resolved":
      return { label: "Đã giải quyết", color: "text-success bg-success/10 border-success/20" };
    case "closed":
      return { label: "Đã đóng", color: "text-muted bg-muted/10 border-muted/20" };
    default:
      return { label: status, color: "text-muted bg-muted/10 border-muted/20" };
  }
};

export default function MyTicketsPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const defaultOrderId = searchParams.get("orderId");

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(Boolean(defaultOrderId));

  // Queries
  const { data: ticketsData, isLoading } = useMyTickets({
    status: statusFilter === "all" ? undefined : statusFilter,
    page: 1,
    pageSize: 20,
  });

  const { data: activeTicket, isLoading: isDetailLoading } = useMyTicketDetail(selectedTicketId ?? 0, {
    enabled: selectedTicketId !== null && selectedTicketId > 0,
  });

  const { data: ordersData } = useMyOrders({ page: 1, size: 20 });

  // Mutations
  const createTicket = useCreateMyTicket();
  const sendMessage = useSendTicketMessage(selectedTicketId ?? 0);

  // Form states
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<"OrderIssue" | "DefectiveItem" | "ReturnRefund" | "GeneralInquiry">(
    defaultOrderId ? "ReturnRefund" : "GeneralInquiry"
  );
  const [orderId, setOrderId] = useState<string>(defaultOrderId || "");
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<string>("");
  const [rmaQuantity, setRmaQuantity] = useState<number>(1);
  const [message, setMessage] = useState("");
  const [rmaReason, setRmaReason] = useState("");
  const [rmaResolution, setRmaResolution] = useState<"Refund" | "ExchangeNew" | "StoreCredit">("Refund");

  const parsedOrderId = orderId ? Number(orderId) : 0;
  const { data: selectedOrderDetail } = useOrderDetail(parsedOrderId, {
    enabled: isCreateOpen && parsedOrderId > 0,
  });

  // Chat reply state
  const [replyText, setReplyText] = useState("");

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      toast.error("Vui lòng nhập tiêu đề yêu cầu.");
      return;
    }
    if (!message.trim()) {
      toast.error("Vui lòng nhập nội dung mô tả chi tiết.");
      return;
    }

    const isRmaFlow = category === "ReturnRefund" || category === "DefectiveItem";
    const resolvedOrderItemId = selectedOrderItemId
      ? Number(selectedOrderItemId)
      : selectedOrderDetail?.items?.[0]?.orderItemId ?? 0;

    if (category === "ReturnRefund" && (!parsedOrderId || !resolvedOrderItemId)) {
      toast.error("Vui lòng chọn đơn hàng và sản phẩm cần đổi trả (RMA).");
      return;
    }

    try {
      const payload: any = {
        subject: subject.trim(),
        category,
        message: message.trim(),
        orderId: parsedOrderId || null,
      };

      if (isRmaFlow && parsedOrderId && resolvedOrderItemId > 0) {
        payload.rmaItem = {
          orderItemId: resolvedOrderItemId,
          quantity: Math.max(1, rmaQuantity),
          reason: rmaReason.trim() || "Yêu cầu đổi trả bảo hành theo đơn hàng",
          resolutionAction: rmaResolution,
        };
      }

      await createTicket.mutateAsync(payload);
      toast.success("Yêu cầu hỗ trợ đã được gửi thành công! Đội ngũ CSKH sẽ phản hồi sớm nhất.");
      setIsCreateOpen(false);
      setSubject("");
      setMessage("");
      setRmaReason("");
      setSelectedOrderItemId("");
      setRmaQuantity(1);
    } catch (err: any) {
      toast.error(err?.message || "Không thể tạo yêu cầu lúc này. Vui lòng thử lại.");
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedTicketId) return;

    try {
      await sendMessage.mutateAsync({ message: replyText.trim() });
      setReplyText("");
      toast.success("Đã gửi phản hồi thành công.");
    } catch (err: any) {
      toast.error(err?.message || "Không thể gửi tin nhắn lúc này.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-muted/10">
        <div>
          <div className="flex items-center gap-3">
            <Link
              to="/account"
              className="p-2 rounded-inner bg-background shadow-neo-sm hover:shadow-neo text-muted hover:text-foreground transition-all"
            >
              <ArrowLeft size={16} />
            </Link>
            <h1 className="responsive-h2 text-foreground tracking-tight flex items-center gap-2">
              Hỗ trợ & Đổi trả RMA
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-mono font-bold">
                CRM Portal
              </span>
            </h1>
          </div>
          <p className="text-muted text-sm mt-1 ml-9">
            Theo dõi tiến trình xử lý khiếu nại, phản ánh dịch vụ và yêu cầu bảo hành đơn hàng
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="gap-2 font-bold text-xs uppercase tracking-wider h-11 px-5 shadow-neo hover:shadow-neo-hover"
        >
          <Plus size={16} /> Tạo yêu cầu hỗ trợ
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "all", label: "Tất cả" },
          { key: "Open", label: "Mới tiếp nhận" },
          { key: "InProgress", label: "Đang xử lý" },
          { key: "WaitingCustomer", label: "Chờ bạn phản hồi" },
          { key: "Resolved", label: "Đã giải quyết" },
          { key: "Closed", label: "Đã đóng" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-2 rounded-button text-xs font-bold uppercase tracking-wider transition-all ${
              statusFilter === tab.key
                ? "bg-primary text-primary-foreground shadow-neo"
                : "bg-background text-muted shadow-neo-sm hover:text-foreground hover:shadow-neo"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content Layout (List + Detail Pane) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Ticket List Pane */}
        <div className={`space-y-4 ${selectedTicketId ? "lg:col-span-5" : "lg:col-span-12"}`}>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-card" />
              <Skeleton className="h-24 w-full rounded-card" />
              <Skeleton className="h-24 w-full rounded-card" />
            </div>
          ) : !ticketsData?.items || ticketsData.items.length === 0 ? (
            <div className="bg-background rounded-card shadow-neo-inset p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-background shadow-neo mx-auto flex items-center justify-center text-muted">
                <MessageSquare size={24} />
              </div>
              <p className="text-base font-bold text-foreground">Chưa có yêu cầu hỗ trợ nào</p>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Khi bạn gửi khiếu nại hoặc yêu cầu đổi trả, trạng thái xử lý và tin nhắn của nhân viên CSKH sẽ hiển thị tại đây.
              </p>
              <Button onClick={() => setIsCreateOpen(true)} variant="outline" size="sm" className="mt-2">
                Gửi yêu cầu đầu tiên
              </Button>
            </div>
          ) : (
            ticketsData.items.map((ticket: TicketSummaryDto) => {
              const catBadge = getCategoryBadge(ticket.category);
              const statBadge = getStatusBadge(ticket.status);
              const CatIcon = catBadge.icon;
              const isSelected = selectedTicketId === ticket.id;

              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`bg-background rounded-card p-5 cursor-pointer transition-all duration-200 border ${
                    isSelected
                      ? "border-primary shadow-neo ring-1 ring-primary"
                      : "border-transparent shadow-neo hover:shadow-neo-hover hover:-translate-y-0.5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        #{ticket.ticketCode}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${catBadge.color}`}>
                        <CatIcon size={11} /> {catBadge.label}
                      </span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-neo-inset-sm ${statBadge.color}`}>
                      {statBadge.label}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-foreground line-clamp-1 mb-1">
                    {ticket.subject}
                  </h3>

                  {ticket.orderNumber && (
                    <div className="text-[11px] text-muted flex items-center gap-1 mb-3">
                      <Package size={12} /> Đơn hàng: <strong className="text-foreground font-mono">{ticket.orderNumber}</strong>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-muted pt-2 border-t border-muted/10">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {formatDateTime(ticket.createdAt)}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-foreground">
                      <MessageSquare size={12} /> {ticket.messageCount} tin nhắn
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Ticket Conversation Detail Pane */}
        {selectedTicketId && (
          <div className="lg:col-span-7 bg-background rounded-card shadow-neo p-6 flex flex-col min-h-[550px] space-y-4">
            {isDetailLoading || !activeTicket ? (
              <div className="space-y-4 p-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-40 w-full" />
              </div>
            ) : (
              <>
                {/* Detail Header */}
                <div className="flex items-start justify-between pb-4 border-b border-muted/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary">
                        #{activeTicket.ticketCode}
                      </span>
                      {(() => {
                        const stat = getStatusBadge(activeTicket.status);
                        return (
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${stat.color}`}>
                            {stat.label}
                          </span>
                        );
                      })()}
                    </div>
                    <h2 className="text-base font-bold text-foreground">
                      {activeTicket.subject}
                    </h2>
                    {activeTicket.orderNumber && (
                      <p className="text-xs text-muted flex items-center gap-1.5">
                        <Package size={13} />
                        Liên kết đơn hàng: <strong className="text-foreground font-mono">{activeTicket.orderNumber}</strong>
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedTicketId(null)}
                    className="p-1.5 rounded-inner bg-background shadow-neo-sm hover:text-foreground text-muted"
                  >
                    ✕
                  </button>
                </div>

                {/* RMA Items Box (if any) */}
                {activeTicket.rmaRequests && activeTicket.rmaRequests.length > 0 && (
                  <div className="p-4 rounded-inner shadow-neo-inset-sm bg-amber-500/5 border border-amber-500/20 space-y-2">
                    <div className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                      <RotateCcw size={14} /> Yêu cầu đổi trả bảo hành (RMA)
                    </div>
                    {activeTicket.rmaRequests.map((rma) => (
                      <div key={rma.id} className="text-xs space-y-1 text-muted">
                        <div>Lý do: <strong className="text-foreground">{rma.reason}</strong></div>
                        <div>Phương thức mong muốn: <strong className="text-foreground">{rma.resolutionAction}</strong></div>
                        <div>Trạng thái thẩm định: <span className="font-bold text-amber-500">{rma.status}</span></div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Messages Chat Stream */}
                <div className="flex-1 overflow-y-auto space-y-4 p-2 custom-scrollbar max-h-[380px]">
                  {activeTicket.messages?.map((msg) => {
                    const isMe = msg.senderType === "Customer";

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div className="flex items-center gap-2 mb-1 text-[10px] text-muted">
                          <span className="font-bold">
                            {isMe ? "Bạn" : msg.senderName || "Chuyên viên CSKH"}
                          </span>
                          <span>•</span>
                          <span>{formatDateTime(msg.createdAt)}</span>
                        </div>

                        <div
                          className={`max-w-[85%] rounded-card p-3.5 text-xs leading-relaxed ${
                            isMe
                              ? "bg-primary text-primary-foreground shadow-neo"
                              : "bg-background shadow-neo-inset border border-muted/10 text-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.message}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Input Box */}
                {activeTicket.status.toLowerCase() !== "closed" ? (
                  <div className="pt-3 border-t border-muted/10 flex items-center gap-2">
                    <Input
                      placeholder="Nhập nội dung phản hồi cho chuyên viên CSKH..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendReply}
                      disabled={sendMessage.isPending || !replyText.trim()}
                      size="sm"
                      className="h-10 px-4"
                    >
                      <Send size={15} />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-xs text-muted py-2 bg-muted/10 rounded">
                    Yêu cầu này đã được đóng. Nếu cần hỗ trợ thêm, vui lòng tạo yêu cầu mới.
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </div>

      {/* Modal / Dialog: Tạo Ticket Mới */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-background rounded-card shadow-neo border border-muted/10 max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-muted/10">
              <div className="flex items-center gap-2 text-foreground font-bold text-lg font-display">
                <MessageSquare className="text-primary" size={20} />
                Tạo yêu cầu hỗ trợ / Đổi trả RMA
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-inner hover:text-foreground text-muted text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              {/* Category */}
              <div className="space-y-1.5">
                <label className="font-bold text-muted uppercase tracking-wider text-[11px]">
                  Loại yêu cầu *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "OrderIssue", label: "Đơn hàng" },
                    { id: "ReturnRefund", label: "Đổi trả RMA" },
                    { id: "DefectiveItem", label: "Sản phẩm lỗi" },
                    { id: "GeneralInquiry", label: "Tư vấn chung" },
                  ].map((cat) => (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => setCategory(cat.id as any)}
                      className={`py-2 px-3 rounded-button font-bold text-xs transition-all border ${
                        category === cat.id
                          ? "bg-primary text-primary-foreground border-primary shadow-neo"
                          : "bg-background text-muted border-muted/20 hover:text-foreground"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-muted uppercase tracking-wider text-[11px]">
                  Đơn hàng liên quan {category === "ReturnRefund" ? "*" : "(tùy chọn)"}
                </label>
                <select
                  value={orderId}
                  onChange={(e) => {
                    setOrderId(e.target.value);
                    setSelectedOrderItemId("");
                    setRmaQuantity(1);
                  }}
                  className="w-full bg-background border border-muted/20 rounded-button p-2.5 text-foreground text-xs shadow-neo-inset-sm focus:outline-none focus:border-primary"
                >
                  <option value="">-- Không gắn đơn hàng --</option>
                  {ordersData?.items?.map((ord) => (
                    <option key={ord.orderId} value={ord.orderId}>
                      #{ord.orderNumber} - {formatDateTime(ord.createdAt)} ({ord.totalMinor ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(ord.totalMinor) : ""})
                    </option>
                  ))}
                </select>
              </div>

              {/* RMA Specific fields */}
              {(category === "ReturnRefund" || category === "DefectiveItem") && (
                <div className="p-3.5 rounded-inner bg-amber-500/5 border border-amber-500/20 space-y-3">
                  <div className="font-bold text-amber-500 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <RotateCcw size={13} /> Thiết lập đổi trả (RMA)
                  </div>

                  {parsedOrderId > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[10px] text-muted font-bold uppercase">Sản phẩm trong đơn *</label>
                        <select
                          value={selectedOrderItemId || String(selectedOrderDetail?.items?.[0]?.orderItemId ?? "")}
                          onChange={(e) => setSelectedOrderItemId(e.target.value)}
                          className="w-full bg-background border border-muted/20 rounded-button p-2 text-foreground text-xs focus:outline-none focus:border-primary"
                        >
                          {!selectedOrderDetail?.items?.length ? (
                            <option value="">Đang tải sản phẩm đơn hàng...</option>
                          ) : (
                            selectedOrderDetail.items.map((it) => (
                              <option key={it.orderItemId ?? it.skuId} value={it.orderItemId ?? ""}>
                                {it.productName} {it.skuName ? `(${it.skuName})` : ""} — SL mua: {it.qty}
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-muted font-bold uppercase">Số lượng trả</label>
                        <Input
                          type="number"
                          min={1}
                          max={
                            selectedOrderDetail?.items?.find(
                              (it) =>
                                String(it.orderItemId) ===
                                (selectedOrderItemId || String(selectedOrderDetail?.items?.[0]?.orderItemId ?? ""))
                            )?.qty ?? 10
                          }
                          value={rmaQuantity}
                          onChange={(e) => setRmaQuantity(Math.max(1, Number(e.target.value) || 1))}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] text-muted font-bold uppercase">Phương thức mong muốn</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "Refund", label: "Hoàn tiền" },
                        { id: "ExchangeNew", label: "Đổi hàng mới" },
                        { id: "StoreCredit", label: "Tích điểm ví" },
                      ].map((res) => (
                        <button
                          type="button"
                          key={res.id}
                          onClick={() => setRmaResolution(res.id as any)}
                          className={`py-1.5 text-[11px] font-bold rounded border ${
                            rmaResolution === res.id
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-background text-muted border-muted/20"
                          }`}
                        >
                          {res.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-muted font-bold uppercase">Lý do đổi trả chi tiết</label>
                    <Input
                      placeholder="Ví dụ: Sản phẩm bị rách viền, giao sai kích thước..."
                      value={rmaReason}
                      onChange={(e) => setRmaReason(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="font-bold text-muted uppercase tracking-wider text-[11px]">
                  Tiêu đề yêu cầu *
                </label>
                <Input
                  placeholder="Ví dụ: Cần kiểm tra lại đơn hàng #ORD-..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="font-bold text-muted uppercase tracking-wider text-[11px]">
                  Mô tả chi tiết *
                </label>
                <TextArea
                  rows={4}
                  placeholder="Mô tả cụ thể vấn đề bạn gặp phải để nhân viên CSKH hỗ trợ nhanh nhất..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={createTicket.isPending}
                  className="font-bold uppercase tracking-wider text-xs px-6"
                >
                  {createTicket.isPending ? "Đang gửi..." : "Gửi yêu cầu"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
