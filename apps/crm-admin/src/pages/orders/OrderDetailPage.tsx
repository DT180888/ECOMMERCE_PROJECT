import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Truck } from "@phosphor-icons/react";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  SHIPMENT_STATUS_META,
  ordersApi,
} from "@/features/orders";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function OrderDetailPage() {
  const { orderId: rawId } = useParams<{ orderId: string }>();
  const orderId = Number(rawId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [nextStatus, setNextStatus] = React.useState<string>("0");
  const [statusNote, setStatusNote] = React.useState("");
  const [dispatchProvider, setDispatchProvider] = React.useState<string>("SIMULATED_EXPRESS");
  const [trackingForm, setTrackingForm] = React.useState<{
    shipmentId: number | null;
    carrier: string;
    trackingNumber: string;
    status: number;
  }>({ shipmentId: null, carrier: "", trackingNumber: "", status: 1 });

  const detailQuery = useQuery({
    queryKey: ["admin-order-detail", orderId],
    queryFn: () => ordersApi.getDetail(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
  });

  React.useEffect(() => {
    if (detailQuery.data) {
      setNextStatus(String(detailQuery.data.status));
      const firstShip = detailQuery.data.shipments[0];
      if (firstShip) {
        setTrackingForm({
          shipmentId: firstShip.shipmentId,
          carrier: firstShip.carrier,
          trackingNumber: firstShip.trackingNumber ?? "",
          status: firstShip.status,
        });
      } else {
        setTrackingForm({
          shipmentId: null,
          carrier: "",
          trackingNumber: "",
          status: 1,
        });
      }
    }
  }, [detailQuery.data]);

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: number;
      status: number;
      note?: string;
    }) => ordersApi.updateStatus(id, status, note),
    onSuccess: () => {
      toast("Đã cập nhật trạng thái đơn hàng", "success");
      setStatusNote("");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Cập nhật trạng thái thất bại",
        "error",
      );
    },
  });

  const updateTrackingMutation = useMutation({
    mutationFn: ({
      shipmentId,
      carrier,
      trackingNumber,
      status,
    }: {
      shipmentId: number;
      carrier: string;
      trackingNumber: string;
      status: number;
    }) =>
      ordersApi.updateShipmentTracking(shipmentId, {
        carrier,
        trackingNumber,
        status,
      }),
    onSuccess: () => {
      toast("Đã cập nhật mã vận đơn", "success");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Cập nhật vận đơn thất bại",
        "error",
      );
    },
  });

  const dispatchMutation = useMutation({
    mutationFn: (providerCode: string) =>
      ordersApi.dispatchShipment(orderId, providerCode),
    onSuccess: (res) => {
      toast(`Đã tạo vận đơn ${res.trackingNumber} (${res.carrier})`, "success");
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-detail", orderId],
      });
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Đẩy đơn sang hãng ship thất bại",
        "error",
      );
    },
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/orders/list");
    }
  };

  if (detailQuery.isLoading) {
    return <DetailPageSkeleton />;
  }

  const o = detailQuery.data;
  if (!o) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-foreground-subtle">
            Không tìm thấy đơn hàng #{rawId}.
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[o.status] ?? {
    label: `Status ${o.status}`,
    tone: "neutral" as const,
  };

  return (
    <div className="space-y-5">
      <StickyPageBar
        onBack={handleBack}
        title={`Đơn hàng ${o.orderNumber}`}
        badges={
          <Badge dot variant={statusMeta.tone}>
            {statusMeta.label}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8/12 */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Sản phẩm trong đơn ({o.items.length})</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:gap-4">
              <div className="space-y-2 sm:hidden">
                {o.items.map((item, idx) => (
                  <div
                    key={`${item.skuId}-${idx}`}
                    className="rounded-xl bg-surface-subtle p-3 text-xs"
                  >
                    <div className="font-medium text-foreground">
                      {item.productName}
                    </div>
                    {item.skuName && (
                      <div className="mt-0.5 text-foreground-subtle">
                        {item.skuName}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-2 text-foreground-muted tabular-nums">
                      <span className="font-mono">
                        {item.qty} × {formatCurrency(item.unitPriceMinor)}
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(item.lineTotalMinor ?? 0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-surface-subtle">
                      <TableHead>Sản phẩm</TableHead>
                      <TableHead className="text-right">SL</TableHead>
                      <TableHead className="text-right">Đơn giá</TableHead>
                      <TableHead className="text-right">Thành tiền</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {o.items.map((item, idx) => (
                      <TableRow key={`${item.skuId}-${idx}`}>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {item.productName}
                          </div>
                          {item.skuName && (
                            <div className="text-xs text-foreground-subtle">
                              {item.skuName}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {item.qty}
                        </TableCell>
                        <TableCell className="text-right font-mono tabular-nums">
                          {formatCurrency(item.unitPriceMinor)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {formatCurrency(item.lineTotalMinor ?? 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col items-end gap-1 rounded-xl bg-surface-subtle/60 px-4 py-3.5 text-xs">
                <div className="text-foreground-muted">
                  Tiền hàng:{" "}
                  <span className="font-mono tabular-nums">
                    {formatCurrency(o.subtotalMinor)}
                  </span>
                </div>
                <div className="text-foreground-muted">
                  Phí vận chuyển:{" "}
                  <span className="font-mono tabular-nums">
                    {formatCurrency(o.shippingMinor)}
                  </span>
                </div>
                {o.discountMinor > 0 && (
                  <div className="text-danger">
                    Giảm giá: -
                    <span className="font-mono tabular-nums">
                      {formatCurrency(o.discountMinor)}
                    </span>
                  </div>
                )}
                <div className="pt-1 text-base font-bold text-foreground">
                  Tổng cộng:{" "}
                  <span className="font-mono text-primary-ink tabular-nums">
                    {formatCurrency(o.totalMinor ?? 0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                Vận đơn giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Đơn vị vận chuyển</Label>
                  <Input
                    value={trackingForm.carrier}
                    onChange={(e) =>
                      setTrackingForm((f) => ({
                        ...f,
                        carrier: e.target.value,
                      }))
                    }
                    placeholder="GHTK, GHN, ViettelPost..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Mã vận đơn</Label>
                  <Input
                    value={trackingForm.trackingNumber}
                    onChange={(e) =>
                      setTrackingForm((f) => ({
                        ...f,
                        trackingNumber: e.target.value,
                      }))
                    }
                    placeholder="Mã tracking..."
                    className="font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Select
                  value={String(trackingForm.status)}
                  onValueChange={(val) =>
                    setTrackingForm((f) => ({
                      ...f,
                      status: Number(val),
                    }))
                  }
                >
                  <SelectTrigger className="w-48 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(SHIPMENT_STATUS_META).map(([val, label]) => (
                      <SelectItem key={val} value={val}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={
                    updateTrackingMutation.isPending ||
                    !trackingForm.shipmentId ||
                    !trackingForm.trackingNumber.trim()
                  }
                  onClick={() => {
                    if (trackingForm.shipmentId) {
                      updateTrackingMutation.mutate({
                        shipmentId: trackingForm.shipmentId,
                        carrier: trackingForm.carrier,
                        trackingNumber: trackingForm.trackingNumber,
                        status: trackingForm.status,
                      });
                    }
                  }}
                >
                  Lưu vận đơn
                </Button>
              </div>
            </CardContent>
          </Card>

          {o.payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Lịch sử thanh toán</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {o.payments.map((p) => (
                  <div
                    key={p.paymentId}
                    className="flex items-center justify-between rounded-xl bg-surface-subtle px-3.5 py-2.5"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {p.provider}
                      </span>
                      {p.providerRef && (
                        <span className="ml-1.5 font-mono text-foreground-subtle">
                          Ref: {p.providerRef}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium tabular-nums">
                        {formatCurrency(p.amountMinor)}
                      </span>
                      <Badge
                        variant={
                          p.status === 1 || p.status === 4
                            ? "success"
                            : p.status === 2
                              ? "danger"
                              : "warning"
                        }
                      >
                        {PAYMENT_STATUS_META[p.status] ?? `Status ${p.status}`}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right 4/12 Sticky Sidebar */}
        <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-16 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Trạng thái đơn hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Select value={nextStatus} onValueChange={setNextStatus}>
                  <SelectTrigger
                    aria-label="Cập nhật trạng thái"
                    className="flex-1 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ORDER_STATUS_META).map(([code, meta]) => (
                      <SelectItem key={code} value={code}>
                        {meta.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={
                    updateStatusMutation.isPending ||
                    nextStatus === String(o.status)
                  }
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: o.orderId,
                      status: Number(nextStatus),
                      note: statusNote.trim() || undefined,
                    })
                  }
                >
                  Cập nhật
                </Button>
              </div>
              <Input
                placeholder="Ghi chú thay đổi trạng thái (tùy chọn)..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                className="text-xs"
              />
              <div className="border-t border-border/60 pt-3 flex items-center gap-2">
                <Select
                  value={dispatchProvider}
                  onValueChange={setDispatchProvider}
                >
                  <SelectTrigger aria-label="Chọn hãng vận chuyển" className="flex-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SIMULATED_EXPRESS">Hỏa tốc (3rd-Party)</SelectItem>
                    <SelectItem value="STORE_PICKUP">Nhận tại quầy</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 text-xs"
                  disabled={dispatchMutation.isPending}
                  onClick={() => dispatchMutation.mutate(dispatchProvider)}
                >
                  <Truck className="mr-1.5 h-3.5 w-3.5" />
                  {dispatchMutation.isPending ? "Đang tạo..." : "Đẩy đơn"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Khách hàng & Giao nhận</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <div className="font-semibold text-foreground">
                  {o.shipToAddress?.recipientName ?? o.email ?? "Khách vãng lai"}
                </div>
                {o.email && (
                  <div className="mt-0.5">
                    <Link
                      to={`/customers/list?search=${encodeURIComponent(o.email)}`}
                      className="text-primary hover:underline"
                    >
                      {o.email}
                    </Link>
                  </div>
                )}
                {o.shipToAddress?.phone && (
                  <div className="mt-0.5 text-foreground-subtle">
                    {o.shipToAddress.phone}
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-surface-subtle p-3">
                <div className="mb-1 font-medium text-foreground-muted">
                  Địa chỉ giao hàng
                </div>
                {o.shipToAddress ? (
                  <div className="text-foreground">
                    {o.shipToAddress.line1}, {o.shipToAddress.city},{" "}
                    {o.shipToAddress.country}
                  </div>
                ) : (
                  <div className="text-foreground-subtle">Chưa có địa chỉ</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mốc thời gian & Ghi chú</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-foreground-muted">
              <div className="flex justify-between">
                <span>Ngày tạo:</span>
                <span className="font-mono text-foreground">
                  {formatDateTime(o.createdAt)}
                </span>
              </div>
              {o.paidAt && (
                <div className="flex justify-between">
                  <span>Thanh toán:</span>
                  <span className="font-mono text-foreground">
                    {formatDateTime(o.paidAt)}
                  </span>
                </div>
              )}
              {o.completedAt && (
                <div className="flex justify-between">
                  <span>Hoàn tất:</span>
                  <span className="font-mono text-foreground">
                    {formatDateTime(o.completedAt)}
                  </span>
                </div>
              )}
              {o.notes && (
                <div className="rounded-xl bg-surface-subtle p-3 text-foreground">
                  {o.notes}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
