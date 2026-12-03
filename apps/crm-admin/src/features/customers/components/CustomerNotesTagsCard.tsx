import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PushPin, Tag, Trash } from "@phosphor-icons/react";
import { formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  customer360Api,
  type Customer360Response,
  type CustomerNoteDto,
} from "../api";

export interface CustomerNotesTagsCardProps {
  userId: string;
  assignedTags: Customer360Response["tags"];
  pinnedNotes: CustomerNoteDto[];
  canManageTags: boolean;
  canManageNotes: boolean;
  children?: React.ReactNode;
}

export function CustomerNotesTagsCard({
  userId,
  assignedTags,
  pinnedNotes,
  canManageTags,
  canManageNotes,
  children,
}: CustomerNotesTagsCardProps) {
  const queryClient = useQueryClient();

  const [noteContent, setNoteContent] = React.useState("");
  const [noteCategory, setNoteCategory] = React.useState("General");
  const [notePinned, setNotePinned] = React.useState(false);
  const [deleteConfirmNoteId, setDeleteConfirmNoteId] = React.useState<
    number | null
  >(null);

  const notesQuery = useQuery({
    queryKey: ["crm", "customer-notes", userId],
    queryFn: () => customer360Api.listNotes(userId),
    enabled: Boolean(userId),
  });

  const allTagsQuery = useQuery({
    queryKey: ["crm", "customer-tags"],
    queryFn: () => customer360Api.listTags(),
    enabled: Boolean(userId),
  });

  const createNoteMutation = useMutation({
    mutationFn: () =>
      customer360Api.createNote(userId, {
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
      customer360Api.togglePinNote(userId, noteId, isPinned),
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
    mutationFn: (noteId: number) => customer360Api.deleteNote(userId, noteId),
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
    mutationFn: (tagIds: number[]) => customer360Api.assignTags(userId, tagIds),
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

  const assignedTagIds = new Set(assignedTags.map((t) => t.tagId));

  return (
    <>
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

      {children}

      <Card>
        <CardHeader>
          <CardTitle>Ghi chú CSKH</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {pinnedNotes.length > 0 && (
            <div className="space-y-1.5 rounded-lg border border-warning-border bg-warning-bg p-3 text-xs">
              <div className="font-semibold text-warning">Ghi chú đã ghim</div>
              {pinnedNotes.map((n) => (
                <div
                  key={n.id}
                  className="whitespace-pre-wrap break-words text-foreground"
                >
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
    </>
  );
}
