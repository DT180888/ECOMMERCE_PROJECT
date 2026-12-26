import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MagnifyingGlass, Tag } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/toast";
import { customer360Api, type Customer360Response } from "../api";

export interface CustomerTagsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  assignedTags: Customer360Response["tags"];
}

export function CustomerTagsModal({
  open,
  onOpenChange,
  userId,
  assignedTags,
}: CustomerTagsModalProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<Set<number>>(new Set());

  React.useEffect(() => {
    if (open) {
      setSelectedIds(new Set(assignedTags.map((t) => t.tagId)));
      setSearch("");
    }
  }, [open, assignedTags]);

  const allTagsQuery = useQuery({
    queryKey: ["crm", "customer-tags"],
    queryFn: () => customer360Api.listTags(),
    enabled: open && Boolean(userId),
  });

  const assignTagsMutation = useMutation({
    mutationFn: (tagIds: number[]) =>
      customer360Api.assignTags(userId, tagIds),
    onSuccess: () => {
      toast("Đã cập nhật nhãn khách hàng", "success");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      onOpenChange(false);
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lỗi cập nhật nhãn khách hàng",
        "error",
      ),
  });

  const allTags = allTagsQuery.data ?? [];
  const filteredTags = allTags.filter((t) =>
    t.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const toggleTag = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Gắn nhãn khách hàng"
        description="Chọn các nhãn phân loại áp dụng cho khách hàng này."
        className="sm:max-w-md"
      >
        <div className="space-y-3">
          <div className="relative">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm nhãn..."
              className="pl-9"
            />
          </div>

          {allTagsQuery.isLoading ? (
            <div className="space-y-2 py-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-xl" />
              ))}
            </div>
          ) : filteredTags.length === 0 ? (
            <div className="rounded-xl bg-surface-subtle/60 py-6 text-center text-xs text-foreground-subtle">
              {allTags.length === 0
                ? "Chưa có nhãn khách hàng nào trong hệ thống."
                : "Không tìm thấy nhãn phù hợp."}
            </div>
          ) : (
            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {filteredTags.map((tag) => {
                const id = tag.id ?? tag.tagId ?? 0;
                const checked = selectedIds.has(id);
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs transition-colors ${
                      checked
                        ? "bg-primary-soft text-primary-ink"
                        : "bg-surface-subtle hover:bg-surface-hover"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleTag(id)}
                        className="bg-surface"
                      />
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: tag.colorHex || "#6366f1" }}
                      />
                      <span className="truncate font-medium text-foreground">
                        {tag.name}
                      </span>
                    </div>
                    <Tag
                      className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
                      aria-hidden="true"
                    />
                  </label>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-surface-subtle/60 px-3.5 py-2.5">
            <span className="text-xs text-foreground-muted">
              Đã chọn: <strong className="text-foreground">{selectedIds.size}</strong> nhãn
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={assignTagsMutation.isPending}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="cta"
                size="sm"
                disabled={assignTagsMutation.isPending}
                onClick={() =>
                  assignTagsMutation.mutate(Array.from(selectedIds))
                }
              >
                {assignTagsMutation.isPending ? "Đang lưu..." : "Lưu nhãn"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
