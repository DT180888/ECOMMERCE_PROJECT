import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDate, formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { accountApi } from "../api";
import type { CreateTicketPayload, RmaResolutionAction } from "../types";

export interface CreateTicketRmaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialOrderId?: number | null;
  initialMode?: "support" | "rma";
  onCreated?: (ticketId: number) => void;
}

const CATEGORY_OPTIONS = [
  { value: "GeneralInquiry", label: "Tư vấn chung" },
  { value: "OrderIssue", label: "Vấn đề đơn hàng" },
  { value: "DefectiveItem", label: "Sản phẩm lỗi / Hư hỏng" },
  { value: "ReturnRefund", label: "Đổi trả & Hoàn tiền (RMA)" },
] as const;

const RESOLUTION_OPTIONS: Array<{ value: RmaResolutionAction; label: string }> =
  [
    { value: "Refund", label: "Hoàn tiền về tài khoản" },
    { value: "ExchangeNew", label: "Đổi sản phẩm mới" },
    { value: "StoreCredit", label: "Quy đổi điểm / Credit mua hàng" },
  ];

export function CreateTicketRmaDialog({
  open,
  onOpenChange,
  initialOrderId = null,
  initialMode = "support",
  onCreated,
}: CreateTicketRmaDialogProps) {
  const queryClient = useQueryClient();

  const [category, setCategory] = useState<string>(
    initialMode === "rma" ? "ReturnRefund" : "GeneralInquiry"
  );
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    initialOrderId ? String(initialOrderId) : "none"
  );
  const [includeRma, setIncludeRma] = useState(initialMode === "rma");
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<string>("");
  const [rmaQuantity, setRmaQuantity] = useState<number>(1);
  const [rmaReason, setRmaReason] = useState("");
  const [resolutionAction, setResolutionAction] =
    useState<RmaResolutionAction>("Refund");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setSubject(
      initialMode === "rma" && initialOrderId
        ? `Yêu cầu đổi trả đơn hàng #${initialOrderId}`
        : ""
    );
    setMessage("");
    setCategory(initialMode === "rma" ? "ReturnRefund" : "GeneralInquiry");
    setSelectedOrderId(initialOrderId ? String(initialOrderId) : "none");
    setIncludeRma(initialMode === "rma");
    setSelectedOrderItemId("");
    setRmaQuantity(1);
    setRmaReason("");
    setResolutionAction("Refund");
  }, [open, initialOrderId, initialMode]);

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ page: 1, size: 30 }),
    queryFn: () => accountApi.getOrders({ page: 1, size: 30 }),
    enabled: open,
  });

  const parsedOrderId =
    selectedOrderId !== "none" ? Number(selectedOrderId) : null;

  const orderDetailQuery = useQuery({
    queryKey: queryKeys.orders.detail(parsedOrderId ?? 0),
    queryFn: () => accountApi.getOrderDetail(parsedOrderId!),
    enabled: open && parsedOrderId !== null && parsedOrderId > 0,
  });

  const orderItems = useMemo(
    () => orderDetailQuery.data?.items ?? [],
    [orderDetailQuery.data?.items]
  );

  useEffect(() => {
    if (orderItems.length > 0 && !selectedOrderItemId) {
      setSelectedOrderItemId(String(orderItems[0].orderItemId));
      setRmaQuantity(1);
    } else if (orderItems.length === 0) {
      setSelectedOrderItemId("");
    }
  }, [orderItems, selectedOrderItemId]);

  const selectedItem = orderItems.find(
    (it) => String(it.orderItemId) === selectedOrderItemId
  );

  const createMutation = useMutation({
    mutationFn: (payload: CreateTicketPayload) =>
      accountApi.createTicket(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["me", "tickets"] });
      toast.success(`Đã gửi yêu cầu ${res.ticketCode} thành công.`);
      onOpenChange(false);
      onCreated?.(res.ticketId);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể gửi yêu cầu hỗ trợ."
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedSubject) {
      setFormError("Vui lòng nhập tiêu đề yêu cầu.");
      return;
    }
    if (!trimmedMessage) {
      setFormError("Vui lòng nhập mô tả chi tiết.");
      return;
    }

    if (includeRma) {
      if (!parsedOrderId) {
        setFormError("Yêu cầu đổi trả (RMA) bắt buộc phải chọn đơn hàng.");
        return;
      }
      if (!selectedOrderItemId || !selectedItem) {
        setFormError("Vui lòng chọn sản phẩm cần đổi trả trong đơn hàng.");
        return;
      }
      if (!rmaReason.trim()) {
        setFormError("Vui lòng nhập lý do đổi trả sản phẩm.");
        return;
      }
      if (rmaQuantity < 1 || rmaQuantity > selectedItem.qty) {
        setFormError(`Số lượng đổi trả phải từ 1 đến ${selectedItem.qty}.`);
        return;
      }
    }

    const payload: CreateTicketPayload = {
      orderId: parsedOrderId,
      subject: trimmedSubject,
      category,
      priority: "Normal",
      message: trimmedMessage,
      rmaItem:
        includeRma && selectedItem
          ? {
              orderItemId: selectedItem.orderItemId,
              quantity: rmaQuantity,
              reason: rmaReason.trim(),
              resolutionAction,
            }
          : null,
    };

    createMutation.mutate(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={includeRma ? "Tạo yêu cầu đổi trả (RMA)" : "Gửi yêu cầu hỗ trợ"}
        description="Đội ngũ CSKH Mart24 sẽ phản hồi trực tiếp trong luồng hội thoại của bạn."
        className="max-h-[90vh] max-w-xl overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-md border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Phân loại yêu cầu" htmlFor="ticket-category" required>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="ticket-category">
                  <SelectValue placeholder="Chọn phân loại" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              label="Đơn hàng liên quan"
              htmlFor="ticket-order"
              required={includeRma}
            >
              <Select
                value={selectedOrderId}
                onValueChange={(val) => {
                  setSelectedOrderId(val);
                  setSelectedOrderItemId("");
                }}
              >
                <SelectTrigger id="ticket-order">
                  <SelectValue placeholder="Chọn đơn hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Không gắn đơn hàng</SelectItem>
                  {ordersQuery.isLoading ? (
                    <SelectItem value="__loading" disabled>
                      Đang tải danh sách đơn hàng...
                    </SelectItem>
                  ) : ordersQuery.isError ? (
                    <SelectItem value="__error" disabled>
                      Không tải được danh sách đơn hàng
                    </SelectItem>
                  ) : (ordersQuery.data?.items ?? []).length === 0 ? (
                    <SelectItem value="__empty" disabled>
                      Bạn chưa có đơn hàng nào
                    </SelectItem>
                  ) : (
                    (ordersQuery.data?.items ?? []).map((ord) => (
                      <SelectItem
                        key={ord.orderId}
                        value={String(ord.orderId)}
                        className="price-text"
                      >
                        #{ord.orderNumber} · {formatDate(ord.createdAt)} ·{" "}
                        {formatVND(ord.totalMinor)}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <FormField label="Tiêu đề" htmlFor="ticket-subject" required>
            <Input
              id="ticket-subject"
              placeholder="Ví dụ: Sản phẩm giao chưa đúng phân loại / Cần hỗ trợ đơn hàng"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </FormField>

          <FormField label="Nội dung chi tiết" htmlFor="ticket-message" required>
            <Textarea
              id="ticket-message"
              rows={3}
              placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </FormField>

          <div className="rounded-md border border-border bg-surface-subtle p-4">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="ticket-include-rma"
                checked={includeRma}
                onCheckedChange={(checked) => setIncludeRma(checked)}
              />
              <label
                htmlFor="ticket-include-rma"
                className="text-sm font-medium text-foreground cursor-pointer select-none"
              >
                Kèm yêu cầu đổi trả / hoàn tiền sản phẩm (RMA)
              </label>
            </div>

            {includeRma && (
              <div className="mt-4 space-y-3 border-t border-border pt-4">
                {!parsedOrderId ? (
                  <p className="text-xs text-foreground-muted">
                    Vui lòng chọn đơn hàng ở phía trên để chọn sản phẩm cần đổi trả.
                  </p>
                ) : orderDetailQuery.isLoading ? (
                  <p className="text-xs text-foreground-muted">
                    Đang tải danh sách sản phẩm trong đơn...
                  </p>
                ) : orderItems.length === 0 ? (
                  <p className="text-xs text-danger">
                    Không tìm thấy sản phẩm nào trong đơn hàng này.
                  </p>
                ) : (
                  <>
                    <FormField
                      label="Sản phẩm đổi trả"
                      htmlFor="rma-order-item"
                      required
                    >
                      <Select
                        value={selectedOrderItemId}
                        onValueChange={(val) => {
                          setSelectedOrderItemId(val);
                          setRmaQuantity(1);
                        }}
                      >
                        <SelectTrigger id="rma-order-item">
                          <SelectValue placeholder="Chọn sản phẩm" />
                        </SelectTrigger>
                        <SelectContent>
                          {orderItems.map((item) => (
                            <SelectItem
                              key={item.orderItemId}
                              value={String(item.orderItemId)}
                            >
                              {item.productName}
                              {item.skuName ? ` (${item.skuName})` : ""} · SL:{" "}
                              {item.qty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormField>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <FormField
                        label={`Số lượng (tối đa ${selectedItem?.qty ?? 1})`}
                        htmlFor="rma-qty"
                        required
                      >
                        <Input
                          id="rma-qty"
                          type="number"
                          min={1}
                          max={selectedItem?.qty ?? 1}
                          value={rmaQuantity}
                          onChange={(e) =>
                            setRmaQuantity(Math.max(1, Number(e.target.value) || 1))
                          }
                        />
                      </FormField>

                      <FormField
                        label="Phương án xử lý"
                        htmlFor="rma-resolution"
                        required
                      >
                        <Select
                          value={resolutionAction}
                          onValueChange={(v) =>
                            setResolutionAction(v as RmaResolutionAction)
                          }
                        >
                          <SelectTrigger id="rma-resolution">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {RESOLUTION_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormField>
                    </div>

                    <FormField label="Lý do đổi trả" htmlFor="rma-reason" required>
                      <Input
                        id="rma-reason"
                        placeholder="Ví dụ: Sản phẩm bị lỗi bao bì, không đúng mẫu đã đặt..."
                        value={rmaReason}
                        onChange={(e) => setRmaReason(e.target.value)}
                      />
                    </FormField>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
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
  );
}
