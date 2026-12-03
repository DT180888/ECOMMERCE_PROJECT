import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Tag } from "@phosphor-icons/react";
import {
  customer360Api,
  usersApi,
  type AdminUserDto,
} from "@/features/customers";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function CustomersListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    page,
    pageSize,
    sortBy,
    sortDir,
    sorting,
    searchValue,
    setSearchValue,
    filterValues,
    setFilters,
    resetFilters,
    onPageChange,
    onPageSizeChange,
    onSortingChange,
    getParam,
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "search",
    defaultSort: { sortBy: "createdAt", sortDir: "desc" },
  });

  const [tagModalOpen, setTagModalOpen] = React.useState(false);
  const [newTagName, setNewTagName] = React.useState("");
  const [newTagDesc, setNewTagDesc] = React.useState("");

  const usersQuery = useQuery({
    queryKey: [
      "admin-users",
      {
        search: searchValue,
        fullName: getParam("fullName"),
        email: getParam("email"),
        phone: getParam("phone"),
        role: getParam("role"),
        isLocked: getBoolParam("isLocked"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        page,
        pageSize,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      usersApi.list({
        page,
        size: pageSize,
        search: searchValue.trim() || undefined,
        fullName: getParam("fullName"),
        email: getParam("email"),
        phone: getParam("phone"),
        role: getParam("role"),
        isLocked: getBoolParam("isLocked"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        sortBy,
        sortDir,
      }),
  });

  const tagsQuery = useQuery({
    queryKey: ["crm", "customer-tags"],
    queryFn: () => customer360Api.listTags(),
  });

  const createTagMutation = useMutation({
    mutationFn: () =>
      customer360Api.createTag({
        name: newTagName,
        colorHex: "#6366F1",
        description: newTagDesc || undefined,
      }),
    onSuccess: () => {
      toast("Đã tạo nhãn khách hàng mới");
      setNewTagName("");
      setNewTagDesc("");
      void queryClient.invalidateQueries({ queryKey: ["crm", "customer-tags"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Không tạo được nhãn",
        "error",
      ),
  });

  const columns = React.useMemo<ColumnDef<AdminUserDto, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Khách hàng",
        meta: {
          filter: {
            type: "text",
            paramKey: "fullName",
            label: "Họ và tên",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.fullName ?? "Chưa đặt tên"}
            </div>
            <div className="text-xs text-foreground-subtle">
              {row.original.email}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        meta: {
          filter: {
            type: "text",
            paramKey: "email",
            label: "Email",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.email}</span>
        ),
      },
      {
        accessorKey: "phone",
        header: "Điện thoại",
        meta: {
          filter: {
            type: "text",
            paramKey: "phone",
            label: "Số điện thoại",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.phone ?? "—"}</span>
        ),
      },
      {
        accessorKey: "roles",
        header: "Vai trò",
        enableSorting: false,
        meta: {
          filter: {
            type: "select",
            paramKey: "role",
            label: "Vai trò",
            options: [
              { label: "Customer", value: "Customer" },
              { label: "Admin", value: "Admin" },
              { label: "Staff", value: "Staff" },
            ],
          },
        },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roles.map((r) => (
              <Badge key={r} variant="primary">
                {r}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: "isLocked",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "select",
            paramKey: "isLocked",
            label: "Trạng thái",
            options: [
              { label: "Hoạt động", value: "false" },
              { label: "Đã khóa", value: "true" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={row.original.isLocked ? "danger" : "success"}>
            {row.original.isLocked ? "Đã khóa" : "Hoạt động"}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tham gia",
        meta: {
          filter: {
            type: "date-range",
            fromParamKey: "createdFrom",
            toParamKey: "createdTo",
            label: "Ngày tham gia",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hồ sơ khách hàng & Users"
        description="Danh sách tài khoản từ ECommerce_API — nhấn vào dòng bất kỳ để mở Customer 360°."
        actions={
          <Button variant="outline" onClick={() => setTagModalOpen(true)}>
            <Tag className="h-4 w-4" aria-hidden="true" />
            Quản lý nhãn ({tagsQuery.data?.length ?? 0})
          </Button>
        }
      />

      <DataTable
        data={usersQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={usersQuery.data?.total ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        manualSorting
        sorting={sorting}
        onSortingChange={onSortingChange}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterValues={filterValues}
        onFilterChange={setFilters}
        onResetFilters={resetFilters}
        isLoading={usersQuery.isLoading}
        searchPlaceholder="Tìm theo email, họ tên, số điện thoại..."
        onRowClick={(row) => navigate(`/customers/list/${row.id}`)}
      />

      <Dialog open={tagModalOpen} onOpenChange={setTagModalOpen}>
        <DialogContent title="Quản lý nhãn khách hàng">
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTagName.trim()) return;
                createTagMutation.mutate();
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <Input
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Tên nhãn (VD: VIP, B2B)..."
                className="flex-1"
              />
              <Input
                value={newTagDesc}
                onChange={(e) => setNewTagDesc(e.target.value)}
                placeholder="Mô tả ngắn..."
                className="flex-1"
              />
              <Button
                type="submit"
                variant="cta"
                disabled={createTagMutation.isPending}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tạo
              </Button>
            </form>

            <div className="max-h-60 space-y-1.5 overflow-y-auto">
              {(tagsQuery.data ?? []).map((t) => (
                <div
                  key={t.id ?? t.tagId}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold">{t.name}</span>
                    {t.description && (
                      <span className="ml-2 text-foreground-subtle">
                        {t.description}
                      </span>
                    )}
                  </div>
                  <Badge variant="neutral">{t.customerCount ?? 0} khách</Badge>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
