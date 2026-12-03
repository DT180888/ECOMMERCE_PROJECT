import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "@phosphor-icons/react";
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
      toast(`Đã xóa vai trò ${roleName}`);
      if (selectedRole === roleName) setSelectedRole(null);
      setDeleteConfirmRole(null);
      void queryClient.invalidateQueries({ queryKey: ["security", "roles"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Xóa vai trò thất bại",
        "error",
      ),
  });

  const roles = rolesQuery.data ?? [];
  const allPermissions = allPermissionsQuery.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân quyền & Vai trò"
        description="Quản lý vai trò Identity, ma trận Permissions và gán quyền trực tiếp từ ECommerce_BE."
        actions={
          <Button variant="cta" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Tạo vai trò mới
          </Button>
        }
      />

      {/* Roles & Permission Matrix */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <RolesListCard
          roles={roles}
          isLoading={rolesQuery.isLoading}
          selectedRole={selectedRole}
          isDeleting={deleteRoleMutation.isPending}
          onSelectRole={setSelectedRole}
          onRequestDeleteRole={setDeleteConfirmRole}
        />

        <PermissionsMatrixCard
          selectedRole={selectedRole}
          allPermissions={allPermissions}
          allPermissionsLoading={allPermissionsQuery.isLoading}
        />
      </div>

      {/* User Role & Claim Assignment */}
      <AssignUserRolesCard onSelectUser={setSelectedUser} />

      {/* Create Role Dialog */}
      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={setSelectedRole}
      />

      {/* Delete Role Confirmation Dialog */}
      <DeleteRoleDialog
        roleName={deleteConfirmRole}
        isPending={deleteRoleMutation.isPending}
        onClose={() => setDeleteConfirmRole(null)}
        onConfirm={(roleName) => deleteRoleMutation.mutate(roleName)}
      />

      {/* User Role & Permissions Drawer */}
      <UserPermissionsDrawer
        user={selectedUser}
        roles={roles}
        allPermissions={allPermissions}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
}
