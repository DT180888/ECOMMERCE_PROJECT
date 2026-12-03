import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { MagnifyingGlass, UserGear } from "@phosphor-icons/react";
import { usersApi, type AdminUserDto } from "@/features/customers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface AssignUserRolesCardProps {
  onSelectUser: (user: AdminUserDto) => void;
}

export function AssignUserRolesCard({
  onSelectUser,
}: AssignUserRolesCardProps) {
  const [userSearch, setUserSearch] = React.useState("");

  const usersQuery = useQuery({
    queryKey: ["security", "users", userSearch],
    queryFn: () =>
      usersApi.list({
        page: 1,
        size: 15,
        search: userSearch.trim() || undefined,
      }),
  });

  const users = usersQuery.data?.items ?? [];

  return (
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
          {users.length === 0 ? (
            <div className="py-8 text-center text-sm text-foreground-subtle">
              {usersQuery.isLoading
                ? "Đang tải danh sách tài khoản..."
                : "Không tìm thấy tài khoản."}
            </div>
          ) : (
            users.map((u) => (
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
                    onClick={() => onSelectUser(u)}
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
              {users.length === 0 ? (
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
                users.map((u) => (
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
                        onClick={() => onSelectUser(u)}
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
  );
}
