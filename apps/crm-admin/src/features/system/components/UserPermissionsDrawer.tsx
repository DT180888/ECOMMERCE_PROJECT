import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Key } from "@phosphor-icons/react";
import type { AdminUserDto } from "@/features/customers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/dialog";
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
      toast("Đã gán vai trò cho tài khoản");
      void queryClient.invalidateQueries({ queryKey: ["security", "users"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Gán vai trò thất bại",
        "error",
      ),
  });

  const saveUserPermsMutation = useMutation({
    mutationFn: () =>
      securityApi.updateUserPermissions(user!.id, Array.from(draftUserPerms)),
    onSuccess: () => {
      toast("Đã lưu quyền bổ sung cho tài khoản");
      void queryClient.invalidateQueries({
        queryKey: ["security", "user-permissions", user?.id],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu quyền tài khoản thất bại",
        "error",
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

  return (
    <Drawer
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={user?.fullName || user?.email || "Phân quyền tài khoản"}
      subtitle={user?.email}
      footer={
        user && (
          <>
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
            <Button
              variant="cta"
              disabled={!isUserPermsDirty || saveUserPermsMutation.isPending}
              onClick={() => saveUserPermsMutation.mutate()}
            >
              <Key className="h-4 w-4" aria-hidden="true" />
              {saveUserPermsMutation.isPending ? "Đang lưu..." : "Lưu claims"}
            </Button>
          </>
        )
      }
    >
      {user && (
        <div className="space-y-5">
          <div className="space-y-2.5 rounded-lg border border-border bg-surface-subtle p-3.5">
            <div className="text-xs font-semibold text-foreground">
              Gán vai trò chính (Role)
            </div>
            <div className="flex items-center gap-2">
              <Select value={assignRoleName} onValueChange={setAssignRoleName}>
                <SelectTrigger className="flex-1">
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
                variant="primary"
                disabled={!assignRoleName || assignUserRoleMutation.isPending}
                onClick={() => assignUserRoleMutation.mutate()}
              >
                Cập nhật Role
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span>Quyền Claim riêng của tài khoản</span>
                  {isUserPermsDirty && <Badge variant="warning">Chưa lưu</Badge>}
                </div>
                <div className="text-xs text-foreground-muted">
                  Ghi đè danh sách permission claims gắn trực tiếp với user
                </div>
              </div>
            </div>

            {userPermissionsQuery.isLoading ? (
              <div className="py-6 text-center text-xs text-foreground-subtle">
                Đang tải quyền tài khoản...
              </div>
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
  );
}
