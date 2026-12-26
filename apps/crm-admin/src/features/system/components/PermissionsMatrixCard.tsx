import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Key } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardListSkeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { securityApi } from "../api";
import { PermissionChecklist } from "./PermissionChecklist";
import { LOCKED_CORE_ROLES, setsEqual } from "../utils";

export interface PermissionsMatrixCardProps {
  selectedRole: string | null;
  allPermissions: string[];
  allPermissionsLoading: boolean;
  onDirtyChange?: (dirty: boolean) => void;
}

export function PermissionsMatrixCard({
  selectedRole,
  allPermissions,
  allPermissionsLoading,
  onDirtyChange,
}: PermissionsMatrixCardProps) {
  const queryClient = useQueryClient();
  const [draftRolePerms, setDraftRolePerms] = React.useState<Set<string>>(
    new Set(),
  );

  const rolePermissionsQuery = useQuery({
    queryKey: ["security", "role-permissions", selectedRole],
    queryFn: () => securityApi.getRolePermissions(selectedRole!),
    enabled: Boolean(selectedRole),
  });

  React.useEffect(() => {
    if (rolePermissionsQuery.data) {
      setDraftRolePerms(new Set(rolePermissionsQuery.data));
    }
  }, [rolePermissionsQuery.data]);

  const saveRolePermsMutation = useMutation({
    mutationFn: () =>
      securityApi.updateRolePermissions(
        selectedRole!,
        Array.from(draftRolePerms),
      ),
    onSuccess: () => {
      toast.success(`Đã lưu ma trận quyền cho vai trò ${selectedRole}`);
      void queryClient.invalidateQueries({
        queryKey: ["security", "role-permissions", selectedRole],
      });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Lưu quyền thất bại"),
  });

  const isCoreRole = selectedRole
    ? LOCKED_CORE_ROLES.has(selectedRole)
    : false;

  const toggleRolePerm = (perm: string) => {
    setDraftRolePerms((prev) => {
      const next = new Set(prev);
      if (next.has(perm)) next.delete(perm);
      else next.add(perm);
      return next;
    });
  };

  const toggleRolePermGroup = (items: string[], selectAll: boolean) => {
    setDraftRolePerms((prev) => {
      const next = new Set(prev);
      for (const item of items) {
        if (selectAll) next.add(item);
        else next.delete(item);
      }
      return next;
    });
  };

  const isRolePermsDirty = React.useMemo(() => {
    if (!selectedRole || isCoreRole || !rolePermissionsQuery.data) return false;
    return !setsEqual(draftRolePerms, new Set(rolePermissionsQuery.data));
  }, [selectedRole, isCoreRole, rolePermissionsQuery.data, draftRolePerms]);

  React.useEffect(() => {
    onDirtyChange?.(isRolePermsDirty);
  }, [isRolePermsDirty, onDirtyChange]);

  return (
    <Card className="lg:col-span-8">
      <CardHeader>
        <div>
          <CardTitle className="flex flex-wrap items-center gap-2">
            <span>Ma trận quyền: {selectedRole ?? "Chưa chọn"}</span>
            {isRolePermsDirty && <Badge variant="warning">Chưa lưu</Badge>}
          </CardTitle>
          <CardDescription>
            {isCoreRole
              ? "Vai trò lõi hệ thống (Admin / Customer) được bảo vệ, chỉ xem."
              : "Bật hoặc tắt các quyền thao tác chi tiết cho vai trò tùy chỉnh."}
          </CardDescription>
        </div>
        {selectedRole && !isCoreRole && (
          <div className="flex flex-wrap items-center gap-2">
            {isRolePermsDirty && (
              <Button
                variant="outline"
                size="sm"
                disabled={saveRolePermsMutation.isPending}
                onClick={() => {
                  setDraftRolePerms(new Set(rolePermissionsQuery.data ?? []));
                  toast.info("Đã khôi phục quyền về trạng thái đã lưu");
                }}
              >
                Khôi phục
              </Button>
            )}
            <Button
              variant="cta"
              size="sm"
              disabled={!isRolePermsDirty || saveRolePermsMutation.isPending}
              onClick={() => saveRolePermsMutation.mutate()}
            >
              <Key className="h-4 w-4" aria-hidden="true" />
              {saveRolePermsMutation.isPending
                ? "Đang lưu..."
                : "Lưu ma trận quyền"}
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {!selectedRole ? (
          <div className="rounded-xl bg-surface-subtle py-10 text-center text-xs text-foreground-subtle">
            Chọn một vai trò bên trái.
          </div>
        ) : rolePermissionsQuery.isLoading || allPermissionsLoading ? (
          <CardListSkeleton count={5} itemClassName="h-14" />
        ) : (
          <PermissionChecklist
            allPermissions={allPermissions}
            selected={
              selectedRole === "Admin"
                ? new Set(allPermissions)
                : draftRolePerms
            }
            disabled={isCoreRole}
            onToggle={toggleRolePerm}
            onToggleGroup={toggleRolePermGroup}
            scrollable
          />
        )}
      </CardContent>
    </Card>
  );
}
