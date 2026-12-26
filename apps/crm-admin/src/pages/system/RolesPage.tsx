import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, WarningCircle } from "@phosphor-icons/react";
import {
  AssignUserRolesCard,
  CreateRoleDialog,
  DeleteRoleDialog,
  PermissionsMatrixCard,
  RolesListCard,
  UserPermissionsDrawer,
  securityApi,
} from "@/features/system";
import type { AdminUserDto } from "@/features/customers";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";

export function RolesPage() {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteConfirmRole, setDeleteConfirmRole] = React.useState<
    string | null
  >(null);
  const [selectedUser, setSelectedUser] = React.useState<AdminUserDto | null>(
    null,
  );
  const [isMatrixDirty, setIsMatrixDirty] = React.useState(false);
  const [pendingRoleSwitch, setPendingRoleSwitch] = React.useState<
    string | null
  >(null);

  const rolesQuery = useQuery({
    queryKey: ["security", "roles"],
    queryFn: () => securityApi.listRoles(),
  });

  const allPermissionsQuery = useQuery({
    queryKey: ["security", "permissions"],
    queryFn: () => securityApi.listAllPermissions(),
  });

  React.useEffect(() => {
    const roles = rolesQuery.data ?? [];
    if (!selectedRole && roles.length > 0) {
      setSelectedRole(roles[0]);
    }
  }, [rolesQuery.data, selectedRole]);

  const deleteRoleMutation = useMutation({
    mutationFn: (roleName: string) => securityApi.deleteRole(roleName),
    onSuccess: (_res, roleName) => {
      toast.success(`Đã xóa vai trò ${roleName}`);
      if (selectedRole === roleName) setSelectedRole(null);
      setDeleteConfirmRole(null);
      void queryClient.invalidateQueries({ queryKey: ["security", "roles"] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Xóa vai trò thất bại",
      ),
  });

  React.useEffect(() => {
    if (!isMatrixDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isMatrixDirty]);

  const roles = rolesQuery.data ?? [];
  const allPermissions = allPermissionsQuery.data ?? [];
  const hasLoadError = rolesQuery.isError || allPermissionsQuery.isError;

  const handleSelectRole = (nextRole: string) => {
    if (nextRole === selectedRole) return;
    if (isMatrixDirty) {
      setPendingRoleSwitch(nextRole);
      return;
    }
    setSelectedRole(nextRole);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân quyền & Vai trò"
        description="Quản lý vai trò, phân quyền truy cập chi tiết và gán vai trò cho nhân sự vận hành."
        actions={
          <Button variant="cta" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Tạo vai trò mới
          </Button>
        }
      />

      {hasLoadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          <span className="flex items-center gap-2">
            <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Không thể tải danh sách vai trò hoặc bảng quyền từ máy chủ.
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void rolesQuery.refetch();
              void allPermissionsQuery.refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <RolesListCard
          roles={roles}
          isLoading={rolesQuery.isLoading}
          selectedRole={selectedRole}
          isDeleting={deleteRoleMutation.isPending}
          onSelectRole={handleSelectRole}
          onRequestDeleteRole={setDeleteConfirmRole}
        />

        <PermissionsMatrixCard
          selectedRole={selectedRole}
          allPermissions={allPermissions}
          allPermissionsLoading={allPermissionsQuery.isLoading}
          onDirtyChange={setIsMatrixDirty}
        />
      </div>

      <AssignUserRolesCard onSelectUser={setSelectedUser} roles={roles} />

      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={setSelectedRole}
      />

      <DeleteRoleDialog
        roleName={deleteConfirmRole}
        isPending={deleteRoleMutation.isPending}
        onClose={() => setDeleteConfirmRole(null)}
        onConfirm={(roleName) => deleteRoleMutation.mutate(roleName)}
      />

      <UserPermissionsDrawer
        user={selectedUser}
        roles={roles}
        allPermissions={allPermissions}
        onClose={() => setSelectedUser(null)}
      />

      <Dialog
        open={Boolean(pendingRoleSwitch)}
        onOpenChange={(next) => {
          if (!next) setPendingRoleSwitch(null);
        }}
      >
        <DialogContent title="Bỏ thay đổi quyền chưa lưu?">
          <div className="space-y-4">
            <p className="text-sm text-foreground-muted">
              Vai trò{" "}
              <span className="font-semibold text-foreground">
                {selectedRole}
              </span>{" "}
              đang có thay đổi chưa được lưu. Nếu chuyển sang{" "}
              <span className="font-semibold text-foreground">
                {pendingRoleSwitch}
              </span>
              , các thay đổi hiện tại sẽ bị hủy.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setPendingRoleSwitch(null)}
              >
                Ở lại lưu tiếp
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (pendingRoleSwitch) {
                    setSelectedRole(pendingRoleSwitch);
                  }
                  setPendingRoleSwitch(null);
                  setIsMatrixDirty(false);
                }}
              >
                Bỏ thay đổi &amp; Chuyển
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
