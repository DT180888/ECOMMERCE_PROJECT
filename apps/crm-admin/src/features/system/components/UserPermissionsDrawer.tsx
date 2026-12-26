import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Key } from "@phosphor-icons/react";
import type { AdminUserDto } from "@/features/customers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { CardListSkeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";
import { securityApi } from "../api";
import { PermissionChecklist } from "./PermissionChecklist";
import { setsEqual } from "../utils";

export interface UserPermissionsDrawerProps {
  user: AdminUserDto | null;
  roles: string[];
  allPermissions: string[];
  onClose: () => void;
}

export function UserPermissionsDrawer({
  user,
  roles,
  allPermissions,
  onClose,
}: UserPermissionsDrawerProps) {
  const queryClient = useQueryClient();
  const [assignRoleName, setAssignRoleName] = React.useState("");
  const [draftUserPerms, setDraftUserPerms] = React.useState<Set<string>>(
    new Set(),
  );
  const [confirmDiscardOpen, setConfirmDiscardOpen] = React.useState(false);

  const userPermissionsQuery = useQuery({
    queryKey: ["security", "user-permissions", user?.id],
    queryFn: () => securityApi.getUserPermissions(user!.id),
    enabled: Boolean(user),
  });

  React.useEffect(() => {
    if (userPermissionsQuery.data) {
      setDraftUserPerms(new Set(userPermissionsQuery.data));
    }
  }, [userPermissionsQuery.data]);

  React.useEffect(() => {
    if (user) {
      setAssignRoleName(user.roles[0] ?? roles[0] ?? "");
    }
  }, [user, roles]);

  const assignUserRoleMutation = useMutation({
    mutationFn: () => securityApi.assignUserRole(user!.id, assignRoleName),
    onSuccess: () => {
      toast.success("Đã gán vai trò cho tài khoản");
      void queryClient.invalidateQueries({ queryKey: ["security", "users"] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Gán vai trò thất bại",
      ),
  });

  const saveUserPermsMutation = useMutation({
    mutationFn: () =>
      securityApi.updateUserPermissions(user!.id, Array.from(draftUserPerms)),
    onSuccess: () => {
      toast.success("Đã lưu quyền bổ sung cho tài khoản");
      void queryClient.invalidateQueries({
        queryKey: ["security", "user-permissions", user?.id],
      });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Lưu quyền tài khoản thất bại",
      ),
  });

  const toggleUserPerm = (perm: string) => {
    setDraftUserPerms((prev) => {
      const next = new Set(prev);
      if (next.has(perm)) next.delete(perm);
      else next.add(perm);
      return next;
    });
  };

  const toggleUserPermGroup = (items: string[], selectAll: boolean) => {
    setDraftUserPerms((prev) => {
      const next = new Set(prev);
      for (const item of items) {
        if (selectAll) next.add(item);
        else next.delete(item);
      }
      return next;
    });
  };

  const isUserPermsDirty = React.useMemo(() => {
    if (!user || !userPermissionsQuery.data) return false;
    return !setsEqual(draftUserPerms, new Set(userPermissionsQuery.data));
  }, [user, userPermissionsQuery.data, draftUserPerms]);

  const handleAttemptClose = () => {
    if (isUserPermsDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <Drawer
        open={Boolean(user)}
        onOpenChange={(open) => {
          if (!open) handleAttemptClose();
        }}
        title={user?.fullName || user?.email || "Phân quyền tài khoản"}
        subtitle={user?.email}
        footer={
          user && (
            <>
              <Button variant="outline" onClick={handleAttemptClose}>
                Đóng
              </Button>
              <Button
                variant="primary"
                disabled={!isUserPermsDirty || saveUserPermsMutation.isPending}
                onClick={() => saveUserPermsMutation.mutate()}
              >
                <Key className="h-4 w-4" aria-hidden="true" />
                {saveUserPermsMutation.isPending
                  ? "Đang lưu..."
                  : "Lưu quyền riêng"}
              </Button>
            </>
          )
        }
      >
        {user && (
          <div className="space-y-5">
            <div className="space-y-2.5 rounded-xl bg-surface-subtle p-3.5">
              <div className="text-xs font-semibold text-foreground">
                Vai trò chính
              </div>
              <div className="flex items-center gap-2">
                <Select value={assignRoleName} onValueChange={setAssignRoleName}>
                  <SelectTrigger
                    aria-label="Chọn vai trò chính"
                    className="flex-1"
                  >
                    <SelectValue placeholder="-- Chọn vai trò --" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  disabled={!assignRoleName || assignUserRoleMutation.isPending}
                  onClick={() => assignUserRoleMutation.mutate()}
                >
                  Cập nhật vai trò
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span>Quyền cấp riêng cho tài khoản</span>
                    {isUserPermsDirty && <Badge variant="warning">Chưa lưu</Badge>}
                  </div>
                  <div className="text-xs text-foreground-subtle">
                    Quyền cấp riêng bổ sung hoặc ghi đè trực tiếp cho tài khoản
                    này bên cạnh Vai trò chính. Bấm &ldquo;Lưu quyền riêng&rdquo;
                    để áp dụng.
                  </div>
                </div>
              </div>

              {userPermissionsQuery.isLoading ? (
                <CardListSkeleton count={5} itemClassName="h-12" />
              ) : (
                <PermissionChecklist
                  allPermissions={allPermissions}
                  selected={draftUserPerms}
                  onToggle={toggleUserPerm}
                  onToggleGroup={toggleUserPermGroup}
                />
              )}
            </div>
          </div>
        )}
      </Drawer>

      <Dialog open={confirmDiscardOpen} onOpenChange={setConfirmDiscardOpen}>
        <DialogContent title="Bỏ thay đổi quyền riêng chưa lưu?">
          <div className="space-y-4">
            <p className="text-sm text-foreground-muted">
              Các quyền cấp riêng bạn vừa chỉnh sửa cho tài khoản này chưa được
              lưu. Nếu đóng ngay, thay đổi sẽ bị hủy.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setConfirmDiscardOpen(false)}
              >
                Ở lại lưu tiếp
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  onClose();
                }}
              >
                Bỏ thay đổi &amp; Đóng
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
