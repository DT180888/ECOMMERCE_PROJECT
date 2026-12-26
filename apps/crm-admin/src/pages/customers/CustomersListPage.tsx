import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Crown,
  LockSimple,
  LockSimpleOpen,
  Plus,
  Tag,
  Trash,
  Users,
} from "@phosphor-icons/react";
import {
  customer360Api,
  loyaltyApi,
  usersApi,
  type AdminUserDto,
  type CustomerTagDto,
} from "@/features/customers";
import { useAuthStore } from "@/features/auth";
import { PERMISSIONS } from "@/app/navigation";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { formatDate } from "@/lib/format";
import { toast } from "@/lib/toast";

const PRESET_COLORS = [
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#6366F1",
  "#14B8A6",
];

export function CustomersListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canManageTags = hasPermission(PERMISSIONS.Crm.ManageTags);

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
    getNumberParam,
    getBoolParam,
  } = useTableUrlFilters({
    defaultPageSize: 20,
    searchKey: "search",
  });

  const [tagModalOpen, setTagModalOpen] = React.useState(false);
  const [newTagName, setNewTagName] = React.useState("");
  const [newTagColor, setNewTagColor] = React.useState(PRESET_COLORS[0]);
  const [newTagDesc, setNewTagDesc] = React.useState("");
  const [deleteConfirmTag, setDeleteConfirmTag] =
    React.useState<CustomerTagDto | null>(null);

  const tagsQuery = useQuery({
    queryKey: ["crm", "customer-tags"],
    queryFn: () => customer360Api.listTags(),
    staleTime: 60_000,
  });

  const tiersQuery = useQuery({
    queryKey: ["crm", "loyalty-tiers"],
    queryFn: () => loyaltyApi.getTiersConfig(),
    staleTime: 60_000,
  });

  const usersQuery = useQuery({
    queryKey: [
      "crm",
      "customers",
      {
        page,
        pageSize,
        search: searchValue,
        fullName: getParam("fullName"),
        phone: getParam("phone"),
        role: getParam("role"),
        loyaltyTier: getParam("loyaltyTier"),
        tagId: getNumberParam("tagId"),
        isLocked: getBoolParam("isLocked"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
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
        phone: getParam("phone"),
        role: getParam("role"),
        loyaltyTier: getParam("loyaltyTier"),
        tagId: getNumberParam("tagId"),
        isLocked: getBoolParam("isLocked"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        sortBy,
        sortDir,
      }),
  });

  const tierColorMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const t of tiersQuery.data ?? []) {
      map.set(t.tierName.toLowerCase(), t.colorHex);
    }
    return map;
  }, [tiersQuery.data]);

  const tagFilterOptions = React.useMemo(
    () =>
      (tagsQuery.data ?? []).map((t) => ({
        label: t.name,
        value: String(t.id ?? t.tagId ?? ""),
      })),
    [tagsQuery.data],
  );

  const createTagMutation = useMutation({
    mutationFn: () =>
      customer360Api.createTag({
        name: newTagName.trim(),
        colorHex: newTagColor,
        description: newTagDesc.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Đã tạo nhãn khách hàng mới");
      setNewTagName("");
      setNewTagDesc("");
      queryClient.invalidateQueries({ queryKey: ["crm", "customer-tags"] });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Không thể tạo nhãn");
    },
  });

  const deleteTagMutation = useMutation({
    mutationFn: (tagId: number) => customer360Api.deleteTag(tagId),
    onSuccess: () => {
      toast.success("Đã xóa nhãn khách hàng");
      setDeleteConfirmTag(null);
      queryClient.invalidateQueries({ queryKey: ["crm", "customer-tags"] });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Không thể xóa nhãn");
    },
  });

  const columns = React.useMemo<ColumnDef<AdminUserDto, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Khách hàng",
        enableSorting: true,
        meta: {
          filter: {
            type: "text",
            key: "fullName",
            placeholder: "Tìm theo tên...",
          },
        },
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="min-w-[180px]">
              <Link
                to={`/customers/list/${u.id}`}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-foreground transition-colors hover:text-primary-ink hover:underline"
              >
                {u.fullName || "(Chưa cập nhật tên)"}
              </Link>
              <div className="text-xs text-foreground-subtle">{u.email}</div>
            </div>
          );
        },
      },
      {
        accessorKey: "loyaltyTier",
        header: "Hạng",
        meta: {
          filter: {
            type: "select",
            key: "loyaltyTier",
            options: [
              { label: "Standard", value: "Standard" },
              { label: "Silver", value: "Silver" },
              { label: "Gold", value: "Gold" },
              { label: "Diamond", value: "Diamond" },
            ],
          },
        },
        cell: ({ row }) => {
          const tier = row.original.loyaltyTier || "Standard";
          const color = tierColorMap.get(tier.toLowerCase()) || "#71717A";
          return (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: `${color}1A`,
                color,
              }}
            >
              <Crown className="h-3 w-3" weight="fill" />
              {tier}
            </span>
          );
        },
      },
      {
        accessorKey: "tags",
        header: "Nhãn",
        meta: {
          filter: {
            type: "select",
            key: "tagId",
            options: tagFilterOptions,
          },
        },
        cell: ({ row }) => {
          const tags = row.original.tags ?? [];
          if (tags.length === 0) {
            return <span className="text-xs text-foreground-subtle">—</span>;
          }
          return (
            <div className="flex max-w-[200px] flex-wrap gap-1">
              {tags.slice(0, 3).map((t) => (
                <span
                  key={t.tagId}
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: `${t.colorHex}1F`,
                    color: t.colorHex,
                  }}
                >
                  {t.name}
                </span>
              ))}
              {tags.length > 3 && (
                <Badge variant="neutral" className="text-[11px]">
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: "Số điện thoại",
        meta: {
          filter: {
            type: "text",
            key: "phone",
            placeholder: "Tìm SĐT...",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted">
            {row.original.phone || "—"}
          </span>
        ),
      },
      {
        accessorKey: "roles",
        header: "Vai trò",
        meta: {
          filter: {
            type: "select",
            key: "role",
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
              <Badge
                key={r}
                variant={r === "Admin" ? "primary" : "neutral"}
                className="text-[11px]"
              >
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
            key: "isLocked",
            options: [
              { label: "Đang hoạt động", value: "false" },
              { label: "Đã khóa", value: "true" },
            ],
          },
        },
        cell: ({ row }) =>
          row.original.isLocked ? (
            <Badge variant="danger" className="gap-1">
              <LockSimple className="h-3 w-3" />
              Khóa
            </Badge>
          ) : (
            <Badge variant="success" className="gap-1">
              <LockSimpleOpen className="h-3 w-3" />
              Hoạt động
            </Badge>
          ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        enableSorting: true,
        meta: {
          filter: {
            type: "date-range",
            fromKey: "createdFrom",
            toKey: "createdTo",
          },
        },
        cell: ({ row }) => (
          <span className="text-xs text-foreground-subtle">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [tagFilterOptions, tierColorMap],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        title="Danh sách khách hàng"
        description="Quản lý hồ sơ 360°, hạng thành viên, nhãn phân loại và lịch sử mua hàng"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canManageTags && (
              <Button variant="outline" onClick={() => setTagModalOpen(true)}>
                <Tag className="h-4 w-4" />
                Quản lý nhãn ({tagsQuery.data?.length ?? 0})
              </Button>
            )}
            <Link to="/customers/segments">
              <Button variant="tonal">
                <Users className="h-4 w-4" />
                Phân khúc RFM
              </Button>
            </Link>
          </div>
        }
      />

      <DataView.Root<AdminUserDto>
        fillHeight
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
      >
        <DataView.Toolbar searchPlaceholder="Tìm theo tên, email hoặc số điện thoại..." />
        <DataView.FilterChips />
        <DataView.Content<AdminUserDto>
          onRowClick={(row) => navigate(`/customers/list/${row.id}`)}
          emptyMessage="Không tìm thấy khách hàng phù hợp với bộ lọc hiện tại."
        />
        <DataView.Pagination />
      </DataView.Root>

      <Dialog open={tagModalOpen} onOpenChange={setTagModalOpen}>
        <DialogContent
          title="Quản lý nhãn khách hàng (Tags)"
          description="Tạo hoặc xóa nhãn để phân loại khách hàng trong CRM."
          className="max-w-lg"
        >
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTagName.trim()) {
                  toast.warning("Vui lòng nhập tên nhãn");
                  return;
                }
                createTagMutation.mutate();
              }}
              className="space-y-3 rounded-xl bg-surface-subtle p-3.5"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <Label>Tên nhãn</Label>
                  <Input
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="VD: VIP, Hay boom hàng..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Mô tả (tùy chọn)</Label>
                  <Input
                    value={newTagDesc}
                    onChange={(e) => setNewTagDesc(e.target.value)}
                    placeholder="Ghi chú phân loại..."
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 text-xs text-foreground-subtle">Màu:</span>
                  {PRESET_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setNewTagColor(hex)}
                      className={`h-5 w-5 rounded-full transition-transform ${
                        newTagColor === hex
                          ? "scale-110 ring-2 ring-primary ring-offset-2 ring-offset-surface-subtle"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Chọn màu ${hex}`}
                    />
                  ))}
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createTagMutation.isPending}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {createTagMutation.isPending ? "Đang tạo..." : "Tạo nhãn"}
                </Button>
              </div>
            </form>

            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {(tagsQuery.data ?? []).length === 0 ? (
                <div className="rounded-xl bg-surface-subtle py-6 text-center text-sm text-foreground-subtle">
                  Chưa có nhãn nào được tạo.
                </div>
              ) : (
                (tagsQuery.data ?? []).map((t) => {
                  const id = t.id ?? t.tagId ?? 0;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-xl bg-surface-subtle px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: t.colorHex }}
                        />
                        <div>
                          <div className="text-sm font-medium text-foreground">
                            {t.name}
                          </div>
                          {t.description && (
                            <div className="text-xs text-foreground-subtle">
                              {t.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteConfirmTag(t)}
                        className="text-foreground-subtle hover:text-danger"
                        title="Xóa nhãn"
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleteConfirmTag)}
        onOpenChange={(o) => !o && setDeleteConfirmTag(null)}
      >
        <DialogContent
          title="Xóa nhãn khách hàng?"
          description={`Nhãn "${deleteConfirmTag?.name}" sẽ bị gỡ khỏi toàn bộ khách hàng đang gắn.`}
          className="max-w-md"
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmTag(null)}
              disabled={deleteTagMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={deleteTagMutation.isPending}
              onClick={() => {
                const id = deleteConfirmTag?.id ?? deleteConfirmTag?.tagId;
                if (id) deleteTagMutation.mutate(id);
              }}
            >
              {deleteTagMutation.isPending ? "Đang xóa..." : "Xác nhận xóa"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
