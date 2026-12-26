import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { UserGear } from "@phosphor-icons/react";
import { usersApi, type AdminUserDto } from "@/features/customers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";

export interface AssignUserRolesCardProps {
  onSelectUser: (user: AdminUserDto) => void;
  roles?: string[];
}

export function AssignUserRolesCard({
  onSelectUser,
  roles,
}: AssignUserRolesCardProps) {
  const [searchInput, setSearchInput] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [filterValues, setFilterValues] = React.useState<
    Record<string, string | undefined>
  >({});

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const roleFilter = filterValues.role;

  const usersQuery = useQuery({
    queryKey: [
      "security",
      "users",
      {
        page,
        pageSize,
        search: debouncedSearch,
        role: roleFilter,
      },
    ],
    queryFn: () =>
      usersApi.list({
        page,
        size: pageSize,
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
      }),
  });

  const roleOptions = React.useMemo(() => {
    const list = roles && roles.length > 0 ? roles : ["Admin", "Staff", "Customer"];
    return list.map((r) => ({ label: r, value: r }));
  }, [roles]);

  const columns = React.useMemo<ColumnDef<AdminUserDto, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Tài khoản",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.original.fullName || "Chưa đặt tên"}
          </span>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-subtle">
            {row.original.email}
          </span>
        ),
      },
      {
        accessorKey: "roles",
        header: "Vai trò hiện tại",
        meta: {
          filter: {
            type: "select",
            key: "role",
            options: roleOptions,
          },
        },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1.5">
            {row.original.roles.length === 0 ? (
              <Badge variant="neutral">Chưa có role</Badge>
            ) : (
              row.original.roles.map((r) => (
                <Badge
                  key={r}
                  variant={r === "Admin" ? "primary" : "neutral"}
                >
                  {r}
                </Badge>
              ))
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Thao tác</div>,
        cell: ({ row }) => (
          <div className="text-right">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onSelectUser(row.original);
              }}
            >
              <UserGear className="h-4 w-4" aria-hidden="true" />
              Phân quyền
            </Button>
          </div>
        ),
      },
    ],
    [roleOptions, onSelectUser],
  );

  return (
    <DataView.Root<AdminUserDto>
      maxHeight
      data={usersQuery.data?.items ?? []}
      columns={columns}
      isLoading={usersQuery.isLoading}
      searchValue={searchInput}
      onSearchChange={setSearchInput}
      manualPagination
      page={page}
      pageSize={pageSize}
      total={usersQuery.data?.total ?? 0}
      onPageChange={setPage}
      onPageSizeChange={(nextSize) => {
        setPageSize(nextSize);
        setPage(1);
      }}
      filterValues={filterValues}
      onFilterChange={(patch) => {
        setFilterValues((prev) => ({ ...prev, ...patch }));
        setPage(1);
      }}
      onResetFilters={(keys) => {
        if (!keys || keys.length === 0) {
          setFilterValues({});
        } else {
          setFilterValues((prev) => {
            const next = { ...prev };
            for (const k of keys) delete next[k];
            return next;
          });
        }
        setPage(1);
      }}
      viewStorageKey="crm-system-assign-user-roles"
    >
      <DataView.Header
        title="Phân quyền theo tài khoản"
        description="Gán vai trò hoặc cấp quyền claim trực tiếp cho từng người dùng"
      />
      <DataView.Toolbar searchPlaceholder="Tìm email, họ tên..." />
      <DataView.FilterChips />
      <DataView.Content<AdminUserDto>
        emptyMessage="Không tìm thấy tài khoản."
        onRowClick={onSelectUser}
        renderCard={(u) => (
          <div className="flex h-full flex-col justify-between gap-3 rounded-xl bg-surface-subtle p-3.5 transition-colors hover:bg-surface-hover">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">
                  {u.fullName || "Chưa đặt tên"}
                </div>
                <div className="truncate font-mono text-xs text-foreground-subtle">
                  {u.email}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectUser(u);
                }}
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
        )}
      />
      <DataView.Pagination />
    </DataView.Root>
  );
}
