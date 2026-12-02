import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Key,
  Lock,
  MagnifyingGlass,
  Plus,
  ShieldCheck,
  Trash,
  UserGear,
} from "@phosphor-icons/react";
import { securityApi } from "@/services/securityApi";
import { usersApi, type AdminUserDto } from "@/services/crmApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogContent, Drawer } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/cn";

const LOCKED_CORE_ROLES = new Set(["Admin", "Customer"]);

function groupPermissionsByModule(permissions: string[]): Array<{
  module: string;
  items: string[];
}> {
  const map = new Map<string, string[]>();
  for (const perm of permissions) {
    const parts = perm.split(".");
    const mod = parts.length >= 2 ? parts[1] : "Other";
    const list = map.get(mod) ?? [];
    list.push(perm);
    map.set(mod, list);
  }
  return Array.from(map.entries()).map(([module, items]) => ({
    module,
    items,
  }));
}

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

function PermissionChecklist({
  allPermissions,
  selected,
  disabled,
  onToggle,
  onToggleGroup,
  scrollable = false,
}: {
  allPermissions: string[];
  selected: Set<string>;
  disabled?: boolean;
  onToggle: (perm: string) => void;
  onToggleGroup?: (items: string[], selectAll: boolean) => void;
  scrollable?: boolean;
}) {
  const [search, setSearch] = React.useState("");
  const normalized = search.trim().toLowerCase();

  const grouped = React.useMemo(() => {
    const groups = groupPermissionsByModule(allPermissions);
    if (!normalized) return groups;
    return groups
      .map((g) => ({
        module: g.module,
        items: g.items.filter(
          (p) =>
            p.toLowerCase().includes(normalized) ||
            g.module.toLowerCase().includes(normalized),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [allPermissions, normalized]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <MagnifyingGlass
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-subtle"
          aria-hidden="true"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Lọc nhanh theo tên module hoặc permission..."
          aria-label="Lọc danh sách quyền"
          className="pl-8 text-xs"
        />
      </div>

      {grouped.length === 0 ? (
        <div className="py-8 text-center text-xs text-foreground-subtle">
          Không tìm thấy quyền phù hợp với &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-1 gap-3 md:grid-cols-2",
            scrollable && "max-h-[440px] overflow-y-auto pr-1",
          )}
        >
          {grouped.map((group) => {
            const selectedCount = group.items.filter((p) =>
              selected.has(p),
            ).length;
            const allSelected =
              group.items.length > 0 && selectedCount === group.items.length;

            return (
              <div
                key={group.module}
                className="rounded-md border border-border bg-surface-subtle p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs font-semibold uppercase tracking-wide text-foreground">
                      {group.module}
                    </span>
                    <span className="rounded-pill bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground-muted tabular-nums">
                      {selectedCount}/{group.items.length}
                    </span>
                  </div>
                  {!disabled && onToggleGroup && (
                    <button
                      type="button"
                      onClick={() => onToggleGroup(group.items, !allSelected)}
                      className="shrink-0 text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
                    >
                      {allSelected ? "Bỏ hết" : "Chọn hết"}
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {group.items.map((perm) => {
                    const label = perm.split(".").slice(2).join(".") || perm;
                    return (
                      <label
                        key={perm}
                        className={cn(
                          "flex items-center gap-2 rounded-sm px-2 py-1 text-xs text-foreground",
                          disabled
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer hover:bg-surface-hover",
                        )}
                      >
                        <Checkbox
                          disabled={disabled}
                          checked={selected.has(perm)}
                          onCheckedChange={() => onToggle(perm)}
                        />
                        <span className="font-mono">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RolesPage() {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
  const [draftRolePerms, setDraftRolePerms] = React.useState<Set<string>>(
    new Set(),
  );
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState("");
  const [deleteConfirmRole, setDeleteConfirmRole] = React.useState<string | null>(
    null,
  );

  const [userSearch, setUserSearch] = React.useState("");
  const [selectedUser, setSelectedUser] = React.useState<AdminUserDto | null>(
    null,
  );
  const [assignRoleName, setAssignRoleName] = React.useState("");
  const [draftUserPerms, setDraftUserPerms] = React.useState<Set<string>>(
    new Set(),
  );

  const rolesQuery = useQuery({
    queryKey: ["security", "roles"],
    queryFn: () => securityApi.listRoles(),
  });

  const allPermissionsQuery = useQuery({
    queryKey: ["security", "permissions"],
    queryFn: () => securityApi.listAllPermissions(),
  });

  const rolePermissionsQuery = useQuery({
    queryKey: ["security", "role-permissions", selectedRole],
    queryFn: () => securityApi.getRolePermissions(selectedRole!),
    enabled: Boolean(selectedRole),
  });

  const usersQuery = useQuery({
    queryKey: ["security", "users", userSearch],
    queryFn: () =>
      usersApi.list({
        page: 1,
        size: 15,
        search: userSearch.trim() || undefined,
      }),
  });

  const userPermissionsQuery = useQuery({
    queryKey: ["security", "user-permissions", selectedUser?.id],
    queryFn: () => securityApi.getUserPermissions(selectedUser!.id),
    enabled: Boolean(selectedUser),
  });

  React.useEffect(() => {
    const roles = rolesQuery.data ?? [];
    if (!selectedRole && roles.length > 0) {
      setSelectedRole(roles[0]);
    }
  }, [rolesQuery.data, selectedRole]);

  React.useEffect(() => {
    if (rolePermissionsQuery.data) {
      setDraftRolePerms(new Set(rolePermissionsQuery.data));
    }
  }, [rolePermissionsQuery.data]);

  React.useEffect(() => {
    if (userPermissionsQuery.data) {
      setDraftUserPerms(new Set(userPermissionsQuery.data));
    }
  }, [userPermissionsQuery.data]);

  React.useEffect(() => {
    if (selectedUser) {
      const roles = rolesQuery.data ?? [];
      setAssignRoleName(selectedUser.roles[0] ?? roles[0] ?? "");
    }
  }, [selectedUser, rolesQuery.data]);

  const createRoleMutation = useMutation({
    mutationFn: () => securityApi.createRole(newRoleName.trim()),
    onSuccess: () => {
      toast(`Đã tạo vai trò ${newRoleName.trim()}`);
      setSelectedRole(newRoleName.trim());
      setNewRoleName("");
      setCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["security", "roles"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Tạo vai trò thất bại",
        "error",
      ),
  });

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

  const saveRolePermsMutation = useMutation({
    mutationFn: () =>
      securityApi.updateRolePermissions(
        selectedRole!,
        Array.from(draftRolePerms),
      ),
    onSuccess: () => {
      toast(`Đã lưu ma trận quyền cho vai trò ${selectedRole}`);
      void queryClient.invalidateQueries({
        queryKey: ["security", "role-permissions", selectedRole],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lưu quyền thất bại", "error"),
  });

  const assignUserRoleMutation = useMutation({
    mutationFn: () =>
      securityApi.assignUserRole(selectedUser!.id, assignRoleName),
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
      securityApi.updateUserPermissions(
        selectedUser!.id,
        Array.from(draftUserPerms),
      ),
    onSuccess: () => {
      toast("Đã lưu quyền bổ sung cho tài khoản");
      void queryClient.invalidateQueries({
        queryKey: ["security", "user-permissions", selectedUser?.id],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu quyền tài khoản thất bại",
        "error",
      ),
  });

  const roles = rolesQuery.data ?? [];
  const allPermissions = allPermissionsQuery.data ?? [];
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

  const toggleUserPerm = (perm: string) => {
    setDraftUserPerms((prev) => {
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

  const isRolePermsDirty = React.useMemo(() => {
    if (!selectedRole || isCoreRole || !rolePermissionsQuery.data) return false;
    return !setsEqual(draftRolePerms, new Set(rolePermissionsQuery.data));
  }, [selectedRole, isCoreRole, rolePermissionsQuery.data, draftRolePerms]);

  const isUserPermsDirty = React.useMemo(() => {
    if (!selectedUser || !userPermissionsQuery.data) return false;
    return !setsEqual(draftUserPerms, new Set(userPermissionsQuery.data));
  }, [selectedUser, userPermissionsQuery.data, draftUserPerms]);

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
        <Card className="lg:col-span-4 lg:sticky lg:top-4 lg:self-start">
          <CardHeader>
            <div>
              <CardTitle>Danh sách vai trò</CardTitle>
              <CardDescription>
                Chọn vai trò để xem hoặc chỉnh ma trận quyền
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {rolesQuery.isLoading ? (
              <div className="py-6 text-center text-xs text-foreground-subtle">
                Đang tải vai trò...
              </div>
            ) : (
              roles.map((role) => {
                const locked = LOCKED_CORE_ROLES.has(role);
                const active = selectedRole === role;
                return (
                  <div
                    key={role}
                    className={cn(
                      "flex items-center justify-between rounded-md border px-3 py-2.5 transition-colors",
                      active
                        ? "border-primary bg-primary-soft/60 ring-1 ring-primary/30"
                        : "border-border bg-surface hover:bg-surface-hover",
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedRole(role)}
                      className="flex flex-1 cursor-pointer items-center gap-2 rounded text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <ShieldCheck
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-primary-ink" : "text-foreground-muted",
                        )}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {role}
                      </span>
                      {locked && (
                        <Badge variant="neutral">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Lõi
                        </Badge>
                      )}
                    </button>
                    {!locked && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Xóa vai trò ${role}`}
                        disabled={deleteRoleMutation.isPending}
                        onClick={() => setDeleteConfirmRole(role)}
                      >
                        <Trash
                          className="h-4 w-4 text-danger"
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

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
                  : "Bật hoặc tắt các permission claim cho vai trò tùy chỉnh."}
              </CardDescription>
            </div>
            {selectedRole && !isCoreRole && (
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
            )}
          </CardHeader>
          <CardContent>
            {!selectedRole ||
            rolePermissionsQuery.isLoading ||
            allPermissionsQuery.isLoading ? (
              <div className="py-10 text-center text-xs text-foreground-subtle">
                {selectedRole
                  ? "Đang tải danh sách quyền..."
                  : "Chọn một vai trò bên trái."}
              </div>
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
      </div>

      {/* User Role & Claim Assignment */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Phân quyền theo tài khoản</CardTitle>
            <CardDescription>
              Gán vai trò hoặc cấp quyền claim trực tiếp cho từng người dùng
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-subtle"
              aria-hidden="true"
            />
            <Input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Tìm email, họ tên..."
              aria-label="Tìm tài khoản phân quyền"
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent className="p-2 pt-0">
          {/* Mobile (<640px): Card list */}
          <div className="space-y-2.5 p-3 sm:hidden">
            {(usersQuery.data?.items ?? []).length === 0 ? (
              <div className="py-8 text-center text-sm text-foreground-subtle">
                {usersQuery.isLoading
                  ? "Đang tải danh sách tài khoản..."
                  : "Không tìm thấy tài khoản."}
              </div>
            ) : (
              (usersQuery.data?.items ?? []).map((u) => (
                <div
                  key={u.id}
                  className="rounded-md border border-border bg-surface p-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {u.fullName || "Chưa đặt tên"}
                      </div>
                      <div className="truncate font-mono text-xs text-foreground-muted">
                        {u.email}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setSelectedUser(u)}
                    >
                      <UserGear className="h-4 w-4" aria-hidden="true" />
                      Phân quyền
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {u.roles.length === 0 ? (
                      <Badge variant="neutral">Chưa có role</Badge>
                    ) : (
                      u.roles.map((r) => (
                        <Badge
                          key={r}
                          variant={r === "Admin" ? "primary" : "neutral"}
                        >
                          {r}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tablet & Desktop (>=640px): Table */}
          <div className="hidden sm:block">
            <Table className="rounded-none border-0">
              <TableHeader>
                <TableRow className="hover:bg-surface-subtle">
                  <TableHead>Tài khoản</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vai trò hiện tại</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(usersQuery.data?.items ?? []).length === 0 ? (
                  <TableRow className="hover:bg-surface">
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-foreground-subtle"
                    >
                      {usersQuery.isLoading
                        ? "Đang tải danh sách tài khoản..."
                        : "Không tìm thấy tài khoản."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (usersQuery.data?.items ?? []).map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium text-foreground">
                        {u.fullName || "Chưa đặt tên"}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-foreground-muted">
                        {u.email}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {u.roles.length === 0 ? (
                            <Badge variant="neutral">Chưa có role</Badge>
                          ) : (
                            u.roles.map((r) => (
                              <Badge
                                key={r}
                                variant={r === "Admin" ? "primary" : "neutral"}
                              >
                                {r}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedUser(u)}
                        >
                          <UserGear className="h-4 w-4" aria-hidden="true" />
                          Phân quyền
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Role Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Tạo vai trò mới">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRoleName.trim()) return;
              createRoleMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="new-role-name"
                className="mb-1 block text-xs font-medium"
              >
                Tên vai trò (VD: Staff, CSKH, Warehouse)
              </label>
              <Input
                id="new-role-name"
                required
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="CSKH"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={createRoleMutation.isPending}
              >
                Tạo vai trò
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Role Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteConfirmRole)}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmRole(null);
        }}
      >
        <DialogContent
          title="Xác nhận xóa vai trò"
          description={`Bạn có chắc muốn xóa vai trò "${deleteConfirmRole}"? Các tài khoản đang gắn vai trò này có thể bị mất quyền truy cập.`}
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmRole(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteRoleMutation.isPending}
              onClick={() => {
                if (deleteConfirmRole) {
                  deleteRoleMutation.mutate(deleteConfirmRole);
                }
              }}
            >
              {deleteRoleMutation.isPending ? "Đang xóa..." : "Xóa vai trò"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* User Role & Permissions Drawer */}
      <Drawer
        open={Boolean(selectedUser)}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
        title={
          selectedUser?.fullName ||
          selectedUser?.email ||
          "Phân quyền tài khoản"
        }
        subtitle={selectedUser?.email}
        footer={
          selectedUser && (
            <>
              <Button
                variant="outline"
                onClick={() => setSelectedUser(null)}
              >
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
        {selectedUser && (
          <div className="space-y-5">
            <div className="space-y-2.5 rounded-lg border border-border bg-surface-subtle p-3.5">
              <div className="text-xs font-semibold text-foreground">
                Gán vai trò chính (Role)
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={assignRoleName}
                  onValueChange={setAssignRoleName}
                >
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
    </div>
  );
}
