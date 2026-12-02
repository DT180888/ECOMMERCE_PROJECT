import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Coins,
  EnvelopeSimple,
  Phone,
  PushPin,
  Tag,
  Trash,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/lib/auth";
import { customer360Api, loyaltyApi } from "@/services/crmApi";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
} from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StickyPageBar } from "@/components/ui/page-header";

export function CustomerDetailPage() {
  const { customerId: userId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canManageNotes = hasPermission(PERMISSIONS.Crm.ManageNotes);
  const canManageTags = hasPermission(PERMISSIONS.Crm.ManageTags);
  const canAdjustPoints = hasPermission(PERMISSIONS.Crm.AdjustPoints);

  const [noteContent, setNoteContent] = React.useState("");
  const [noteCategory, setNoteCategory] = React.useState("General");
  const [notePinned, setNotePinned] = React.useState(false);
  const [deleteConfirmNoteId, setDeleteConfirmNoteId] = React.useState<
    number | null
  >(null);

  const [pointsDelta, setPointsDelta] = React.useState("100");
  const [pointsReason, setPointsReason] = React.useState("");

  const profileQuery = useQuery({
    queryKey: ["crm", "customer-360", userId],
    queryFn: () => customer360Api.get360(userId!),
    enabled: Boolean(userId),
  });

  const notesQuery = useQuery({
    queryKey: ["crm", "customer-notes", userId],
    queryFn: () => customer360Api.listNotes(userId!),
    enabled: Boolean(userId),
  });

  const allTagsQuery = useQuery({
    queryKey: ["crm", "customer-tags"],
    queryFn: () => customer360Api.listTags(),
    enabled: Boolean(userId),
  });

  const ledgerQuery = useQuery({
    queryKey: ["crm", "loyalty-ledger", userId],
    queryFn: () => loyaltyApi.getLedger(userId!, 1, 20),
    enabled: Boolean(userId),
  });

  const createNoteMutation = useMutation({
    mutationFn: () =>
      customer360Api.createNote(userId!, {
        content: noteContent,
        category: noteCategory,
        isPinned: notePinned,
      }),
    onSuccess: () => {
      toast("Đã lưu ghi chú khách hàng");
      setNoteContent("");
      setNotePinned(false);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-notes", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lỗi thêm ghi chú", "error"),
  });

  const togglePinMutation = useMutation({
    mutationFn: ({ noteId, isPinned }: { noteId: number; isPinned: boolean }) =>
      customer360Api.togglePinNote(userId!, noteId, isPinned),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-notes", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: number) => customer360Api.deleteNote(userId!, noteId),
    onSuccess: () => {
      toast("Đã xóa ghi chú");
      setDeleteConfirmNoteId(null);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-notes", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
    },
  });

  const assignTagsMutation = useMutation({
    mutationFn: (tagIds: number[]) =>
      customer360Api.assignTags(userId!, tagIds),
    onSuccess: () => {
      toast("Đã cập nhật nhãn khách hàng");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "customer-tags"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lỗi cập nhật nhãn", "error"),
  });

  const adjustPointsMutation = useMutation({
    mutationFn: () =>
      loyaltyApi.adjustPoints(userId!, {
        pointsDelta: Number(pointsDelta) || 0,
        reason: pointsReason,
      }),
    onSuccess: (res) => {
      toast(`Đã điều chỉnh điểm. Số dư mới: ${formatNumber(res.newBalance)}`);
      setPointsReason("");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["crm", "loyalty-ledger", userId],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lỗi điều chỉnh điểm", "error"),
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/customers/list");
    }
  };

  if (profileQuery.isLoading) {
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

  const data = profileQuery.data;
  if (profileQuery.isError || !data) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-danger">
            {profileQuery.error instanceof Error
              ? profileQuery.error.message
              : `Không tải được hồ sơ khách hàng ${userId}.`}
          </CardContent>
        </Card>
      </div>
    );
  }

  const assignedTagIds = new Set((data.tags ?? []).map((t) => t.tagId));

  return (
    <div className="space-y-5">
      {/* Header */}
      <StickyPageBar
        onBack={handleBack}
        title="Hồ sơ Customer 360°"
      />

      {/* 2-Column 360 Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Metrics & Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Tổng quan Customer 360°</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Tổng chi tiêu (CLV)
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {formatCurrency(data.metrics.lifetimeSpendMinor)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Giá trị TB (AOV)
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {formatCurrency(data.metrics.aovMinor)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Số đơn hoàn tất / Tổng
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {data.metrics.completedOrderCount} /{" "}
                    {data.metrics.totalOrderCount}
                  </div>
                </div>
              </div>

              {data.activities.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                    Hoạt động gần đây
                  </div>
                  <div className="space-y-2">
                    {data.activities.slice(0, 6).map((act) => (
                      <div
                        key={act.id}
                        className="rounded-md border border-border-subtle px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-foreground">
                            {act.title}
                          </span>
                          <span className="font-mono text-[11px] text-foreground-subtle">
                            {formatDateTime(act.createdAt)}
                          </span>
                        </div>
                        {act.description && (
                          <div className="mt-0.5 text-foreground-muted">
                            {act.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders with Cross-Linking */}
          <Card>
            <CardHeader>
              <CardTitle>
                Đơn hàng gần đây ({data.recentOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.recentOrders.length === 0 ? (
                <div className="text-xs text-foreground-subtle">
                  Khách chưa có đơn hàng nào.
                </div>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {data.recentOrders.map((o) => (
                    <Link
                      key={o.orderId}
                      to={`/orders/list/${o.orderId}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-3.5 py-2.5 text-xs transition-colors hover:border-border-strong hover:bg-surface-hover"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono font-semibold text-primary-ink">
                          {o.orderNumber}
                        </div>
                        <div className="text-foreground-subtle">
                          {o.itemCount} SP · {formatDate(o.createdAt)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono font-medium text-foreground tabular-nums">
                          {formatCurrency(o.totalMinor)}
                        </div>
                        <Badge variant="neutral">{o.statusText}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Loyalty & Points */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-primary" aria-hidden="true" />
                Loyalty & Điểm thưởng ({formatNumber(data.loyalty?.pointsBalance ?? 0)}{" "}
                điểm)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {canAdjustPoints && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const delta = Number(pointsDelta) || 0;
                    if (!pointsReason.trim() || delta === 0) return;
                    adjustPointsMutation.mutate();
                  }}
                  className="space-y-2.5 rounded-lg border border-border bg-surface-subtle p-3.5"
                >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Điều chỉnh điểm thưởng thủ công
                  </span>
                  {(Number(pointsDelta) || 0) !== 0 && (
                    <span className="font-mono text-[11px] text-foreground-muted tabular-nums">
                      Dự kiến:{" "}
                      <span className="font-semibold text-foreground">
                        {formatNumber(
                          Math.max(
                            0,
                            (data.loyalty?.pointsBalance ?? 0) +
                              (Number(pointsDelta) || 0),
                          ),
                        )}
                      </span>{" "}
                      điểm
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <Input
                    type="number"
                    value={pointsDelta}
                    onChange={(e) => setPointsDelta(e.target.value)}
                    placeholder="+100 hoặc -50"
                    className="font-mono text-xs"
                  />
                  <Input
                    required
                    value={pointsReason}
                    onChange={(e) => setPointsReason(e.target.value)}
                    placeholder="Lý do điều chỉnh bắt buộc..."
                    className="text-xs sm:col-span-2"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={
                    !pointsReason.trim() ||
                    (Number(pointsDelta) || 0) === 0 ||
                    adjustPointsMutation.isPending
                  }
                >
                  {adjustPointsMutation.isPending
                    ? "Đang xử lý..."
                    : "Xác nhận điều chỉnh điểm"}
                </Button>
              </form>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-foreground-muted">
                  Lịch sử biến động điểm
                </div>
                {(ledgerQuery.data?.items ?? []).length === 0 ? (
                  <div className="text-xs text-foreground-subtle">
                    Chưa có giao dịch điểm.
                  </div>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {(ledgerQuery.data?.items ?? []).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-border-subtle px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium">
                            {item.description}
                          </div>
                          <div className="font-mono text-[11px] text-foreground-subtle">
                            {item.sourceType} · {formatDateTime(item.createdAt)}
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono tabular-nums">
                          <div
                            className={
                              item.pointsDelta >= 0
                                ? "font-semibold text-success"
                                : "font-semibold text-danger"
                            }
                          >
                            {item.pointsDelta >= 0
                              ? `+${item.pointsDelta}`
                              : item.pointsDelta}
                          </div>
                          <div className="text-[11px] text-foreground-subtle">
                            Dư {item.balanceAfter}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 1/3 Sticky Sidebar */}
        <div className="order-first space-y-5 lg:order-none lg:sticky lg:top-[72px] lg:self-start lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1">
          {/* Customer Profile Card */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-ink"
                >
                  {(data.profile.fullName || data.profile.email || "K")
                    .trim()
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold text-foreground">
                    {data.profile.fullName || "Khách hàng"}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge variant="primary">
                      {data.loyalty?.currentTier ?? "Standard"}
                    </Badge>
                    {data.rfm && (
                      <Badge variant="neutral">
                        RFM: {data.rfm.segmentKey} ({data.rfm.rScore}-
                        {data.rfm.fScore}-{data.rfm.mScore})
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs text-foreground-muted">
                <div className="flex items-center gap-2 min-w-0">
                  <EnvelopeSimple className="h-3.5 w-3.5 shrink-0 text-foreground-subtle" aria-hidden="true" />
                  <span className="truncate">{data.profile.email ?? userId}</span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-foreground-subtle" aria-hidden="true" />
                  <span className="font-mono tabular-nums">
                    {data.profile.phone ?? "Chưa có SĐT"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
                Nhãn khách hàng
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(allTagsQuery.data ?? []).length === 0 ? (
                <div className="text-xs text-foreground-subtle">
                  Chưa có nhãn khách hàng nào.
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(allTagsQuery.data ?? []).map((tag) => {
                    const id = tag.id ?? tag.tagId ?? 0;
                    const active = assignedTagIds.has(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        disabled={!canManageTags || assignTagsMutation.isPending}
                        onClick={() => {
                          if (!canManageTags) return;
                          const next = new Set(assignedTagIds);
                          if (active) next.delete(id);
                          else next.add(id);
                          assignTagsMutation.mutate(Array.from(next));
                        }}
                        className={`rounded-pill border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 ${
                          active
                            ? "border-primary bg-primary-soft text-primary-ink"
                            : "border-border bg-surface text-foreground-muted hover:bg-surface-hover"
                        }`}
                      >
                        {tag.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {data.addresses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sổ địa chỉ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {data.addresses.map((addr) => (
                  <div
                    key={addr.addressId}
                    className="rounded-md border border-border-subtle p-2.5 text-foreground-muted"
                  >
                    <div className="font-medium text-foreground">
                      {addr.recipientName} ({addr.phone ?? "—"})
                    </div>
                    <div className="mt-0.5">{addr.fullAddress}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Ghi chú CSKH</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.pinnedNotes.length > 0 && (
                <div className="space-y-1.5 rounded-lg border border-warning-border bg-warning-bg p-3 text-xs">
                  <div className="font-semibold text-warning">Ghi chú đã ghim</div>
                  {data.pinnedNotes.map((n) => (
                    <div key={n.id} className="whitespace-pre-wrap break-words text-foreground">
                      • {n.content}{" "}
                      <span className="text-foreground-subtle">
                        ({n.authorName})
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {canManageNotes && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!noteContent.trim()) return;
                    createNoteMutation.mutate();
                  }}
                  className="space-y-2.5"
                >
                <div className="flex items-center gap-2">
                  <Select value={noteCategory} onValueChange={setNoteCategory}>
                    <SelectTrigger className="h-8 w-[140px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Care">CSKH</SelectItem>
                      <SelectItem value="Warning">Cảnh báo</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-foreground-muted">
                    <Checkbox
                      checked={notePinned}
                      onCheckedChange={setNotePinned}
                    />
                    Ghim
                  </label>
                </div>
                <Textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Nhập ghi chú chăm sóc khách hàng..."
                />
                <Button
                  type="submit"
                  variant="cta"
                  size="sm"
                  className="w-full"
                  disabled={!noteContent.trim() || createNoteMutation.isPending}
                >
                  {createNoteMutation.isPending ? "Đang lưu..." : "Lưu ghi chú"}
                </Button>
              </form>
              )}

              <div className="space-y-2">
                {(notesQuery.data ?? []).length === 0 ? (
                  <div className="py-3 text-center text-xs text-foreground-subtle">
                    Chưa có ghi chú chăm sóc nào.
                  </div>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {(notesQuery.data ?? []).map((note) => (
                      <div
                        key={note.id}
                        className="space-y-1.5 rounded-lg border border-border p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <Badge variant={note.isPinned ? "warning" : "neutral"}>
                              {note.category}
                            </Badge>
                            <span className="truncate font-medium">
                              {note.authorName}
                            </span>
                          </div>
                          {canManageNotes && (
                            <div className="flex shrink-0 items-center gap-1">
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label="Ghim hoặc bỏ ghim"
                                onClick={() =>
                                  togglePinMutation.mutate({
                                    noteId: note.id,
                                    isPinned: !note.isPinned,
                                  })
                                }
                              >
                                <PushPin
                                  className={`h-3.5 w-3.5 ${note.isPinned ? "text-warning" : ""}`}
                                  weight={note.isPinned ? "fill" : "regular"}
                                  aria-hidden="true"
                                />
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label="Xóa ghi chú"
                                onClick={() => setDeleteConfirmNoteId(note.id)}
                              >
                                <Trash
                                  className="h-3.5 w-3.5 text-danger"
                                  aria-hidden="true"
                                />
                              </Button>
                            </div>
                          )}
                        </div>
                        <p className="whitespace-pre-wrap break-words text-foreground">
                          {note.content}
                        </p>
                        <div className="font-mono text-[11px] text-foreground-subtle">
                          {formatDateTime(note.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={deleteConfirmNoteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmNoteId(null);
        }}
      >
        <DialogContent
          title="Xác nhận xóa ghi chú"
          description="Ghi chú này sẽ bị xóa khỏi hồ sơ khách hàng và không thể khôi phục."
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmNoteId(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteNoteMutation.isPending}
              onClick={() => {
                if (deleteConfirmNoteId !== null) {
                  deleteNoteMutation.mutate(deleteConfirmNoteId);
                }
              }}
            >
              {deleteNoteMutation.isPending ? "Đang xóa..." : "Xóa ghi chú"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
