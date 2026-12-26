import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Lightning,
  PencilSimple,
  Play,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import {
  automationApi,
  type AutomationTriggerDto,
} from "@/features/marketing";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/toast";

export function AutomationPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AutomationTriggerDto | null>(
    null,
  );
  const [deleteConfirm, setDeleteConfirm] =
    React.useState<AutomationTriggerDto | null>(null);

  const [triggerName, setTriggerName] = React.useState("");
  const [eventType, setEventType] = React.useState("DormantCustomer");
  const [channel, setChannel] = React.useState("Email");
  const [templateContent, setTemplateContent] = React.useState("");
  const [couponCodeTemplate, setCouponCodeTemplate] = React.useState("");

  const triggersQuery = useQuery({
    queryKey: ["crm", "automation-triggers"],
    queryFn: () => automationApi.list(),
  });

  const openCreate = () => {
    setEditing(null);
    setTriggerName("");
    setEventType("DormantCustomer");
    setChannel("Email");
    setTemplateContent("");
    setCouponCodeTemplate("");
    setModalOpen(true);
  };

  const openEdit = (t: AutomationTriggerDto) => {
    setEditing(t);
    setTriggerName(t.triggerName);
    setEventType(t.eventType);
    setChannel(t.channel);
    setTemplateContent(t.templateContent);
    setCouponCodeTemplate(t.couponCodeTemplate ?? "");
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        await automationApi.update(editing.id, {
          triggerName,
          channel,
          templateContent,
          couponCodeTemplate: couponCodeTemplate || undefined,
        });
        return;
      }
      await automationApi.create({
        triggerName,
        eventType,
        channel,
        templateContent,
        couponCodeTemplate: couponCodeTemplate || undefined,
        isEnabled: true,
      });
    },
    onSuccess: () => {
      toast.success(
        editing ? "Đã cập nhật kịch bản" : "Đã tạo kịch bản tự động hóa",
      );
      setModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "automation-triggers"],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Lưu kịch bản thất bại",
      ),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isEnabled }: { id: number; isEnabled: boolean }) =>
      automationApi.toggle(id, isEnabled),
    onSuccess: () => {
      toast.success("Đã thay đổi trạng thái kịch bản");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "automation-triggers"],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => automationApi.delete(id),
    onSuccess: () => {
      toast.success("Đã xóa kịch bản tự động hóa");
      setDeleteConfirm(null);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "automation-triggers"],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Xóa kịch bản thất bại",
      ),
  });

  const runNowMutation = useMutation({
    mutationFn: () => automationApi.runNow(),
    onSuccess: (msg) =>
      toast.success(typeof msg === "string" ? msg : "Đã chạy quét kịch bản"),
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Chạy kịch bản thất bại",
      ),
  });

  const triggers = triggersQuery.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tự động hóa Marketing"
        description="Quản lý Trigger, mẫu nội dung, coupon đính kèm và chạy quét trực tiếp từ ECommerce_BE."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              disabled={runNowMutation.isPending}
              onClick={() => runNowMutation.mutate()}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {runNowMutation.isPending ? "Đang quét..." : "Chạy quét ngay"}
            </Button>
            <Button variant="cta" onClick={openCreate}>
              <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
              Tạo kịch bản
            </Button>
          </div>
        }
      />

      {triggersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-56 w-full rounded-xl" />
          ))}
        </div>
      ) : triggers.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-foreground-subtle">
            Chưa có kịch bản tự động hóa.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {triggers.map((rule) => (
            <Card key={rule.id}>
              <CardHeader>
                <div className="min-w-0">
                  <CardTitle className="flex items-center gap-1.5 truncate">
                    <Lightning
                      className="h-4 w-4 shrink-0 text-primary-ink"
                      aria-hidden="true"
                    />
                    <span className="truncate">{rule.triggerName}</span>
                  </CardTitle>
                  <CardDescription>{rule.eventType}</CardDescription>
                </div>
                <Badge dot variant={rule.isEnabled ? "success" : "neutral"}>
                  {rule.isEnabled ? "Đang bật" : "Tạm dừng"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-foreground-subtle">Kênh gửi</span>
                  <span className="font-medium text-foreground">
                    {rule.channel}
                  </span>
                </div>
                {rule.couponCodeTemplate && (
                  <div className="flex justify-between">
                    <span className="text-foreground-subtle">Coupon mẫu</span>
                    <span className="font-mono font-semibold text-primary-ink">
                      {rule.couponCodeTemplate}
                    </span>
                  </div>
                )}
                <p className="line-clamp-2 rounded-xl bg-surface-subtle p-2.5 text-foreground-muted">
                  {rule.templateContent}
                </p>
                <div className="font-mono text-[11px] text-foreground-subtle">
                  Cập nhật: {formatDateTime(rule.updatedAt)}
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(rule)}
                  >
                    <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                    Sửa
                  </Button>
                  <Button
                    variant={rule.isEnabled ? "outline" : "cta"}
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      toggleMutation.mutate({
                        id: rule.id,
                        isEnabled: !rule.isEnabled,
                      })
                    }
                  >
                    {rule.isEnabled ? "Tạm dừng" : "Kích hoạt"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Xóa kịch bản ${rule.triggerName}`}
                    onClick={() => setDeleteConfirm(rule)}
                  >
                    <Trash
                      className="h-3.5 w-3.5 text-danger"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          title={editing ? "Chỉnh sửa kịch bản" : "Tạo kịch bản Automation"}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!triggerName.trim() || !templateContent.trim()) return;
              saveMutation.mutate();
            }}
            className="space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground-muted">
                Tên kịch bản
              </label>
              <Input
                required
                value={triggerName}
                onChange={(e) => setTriggerName(e.target.value)}
                placeholder="VD: Nhắc giỏ hàng bỏ quên 2h"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground-muted">
                  Sự kiện kích hoạt
                </label>
                <Select
                  disabled={Boolean(editing)}
                  value={eventType}
                  onValueChange={setEventType}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DormantCustomer">
                      Khách ngủ đông (90 ngày)
                    </SelectItem>
                    <SelectItem value="Birthday">Sinh nhật khách hàng</SelectItem>
                    {eventType !== "DormantCustomer" &&
                      eventType !== "Birthday" && (
                        <SelectItem value={eventType}>{eventType}</SelectItem>
                      )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground-muted">
                  Kênh gửi
                </label>
                <Select value={channel} onValueChange={setChannel}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="ZaloZNS">Zalo ZNS</SelectItem>
                    <SelectItem value="SMS">SMS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground-muted">
                Mã Coupon đính kèm (tùy chọn)
              </label>
              <Input
                value={couponCodeTemplate}
                onChange={(e) => setCouponCodeTemplate(e.target.value)}
                placeholder="VD: WINBACK15"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground-muted">
                Nội dung mẫu
              </label>
              <Textarea
                required
                value={templateContent}
                onChange={(e) => setTemplateContent(e.target.value)}
                placeholder="Xin chào {{CustomerName}}, bạn vẫn còn..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={saveMutation.isPending}
              >
                Lưu kịch bản
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteConfirm !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirm(null);
        }}
      >
        <DialogContent
          title="Xác nhận xóa kịch bản"
          description={
            deleteConfirm
              ? `Kịch bản "${deleteConfirm.triggerName}" sẽ bị xóa vĩnh viễn.`
              : undefined
          }
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirm(null)}
              disabled={deleteMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteConfirm) {
                  deleteMutation.mutate(deleteConfirm.id);
                }
              }}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa kịch bản"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
