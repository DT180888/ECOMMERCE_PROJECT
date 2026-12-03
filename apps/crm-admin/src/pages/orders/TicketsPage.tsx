import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "@phosphor-icons/react";
import { ticketsApi, type TicketSummaryDto } from "@/features/orders";
import { usersApi } from "@/features/customers";
import { ordersApi } from "@/features/orders";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";

export function TicketsPage() {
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
    searchKey: "keyword",
    defaultSort: { sortBy: "createdAt", sortDir: "desc" },
  });

  const [createOpen, setCreateOpen] = React.useState(false);
  const [newUserId, setNewUserId] = React.useState("");
  const [selectedUserLabel, setSelectedUserLabel] = React.useState("");
  const [userSearch, setUserSearch] = React.useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = React.useState("");
  const [newOrderId, setNewOrderId] = React.useState("");
  const [selectedOrderLabel, setSelectedOrderLabel] = React.useState("");
  const [orderSearch, setOrderSearch] = React.useState("");
  const [debouncedOrderSearch, setDebouncedOrderSearch] = React.useState("");
  const [newSubject, setNewSubject] = React.useState("");
  const [newCategory, setNewCategory] = React.useState("GeneralInquiry");
  const [newPriority, setNewPriority] = React.useState("Normal");
  const [newMessage, setNewMessage] = React.useState("");

  React.useEffect(() => {
    const t = window.setTimeout(() => setDebouncedUserSearch(userSearch.trim()), 250);
    return () => window.clearTimeout(t);
  }, [userSearch]);

  React.useEffect(() => {
    const t = window.setTimeout(() => setDebouncedOrderSearch(orderSearch.trim()), 250);
    return () => window.clearTimeout(t);
  }, [orderSearch]);

  const usersSearchQuery = useQuery({
    queryKey: ["crm", "tickets-user-search", debouncedUserSearch],
    queryFn: () =>
      usersApi.list({
        page: 1,
        size: 15,
        search: debouncedUserSearch || undefined,
      }),
    enabled: createOpen,
  });

  const ordersSearchQuery = useQuery({
    queryKey: ["crm", "tickets-order-search", debouncedOrderSearch],
    queryFn: () =>
      ordersApi.list({
        page: 1,
        size: 15,
        keyword: debouncedOrderSearch || undefined,
      }),
    enabled: createOpen,
  });

  const ticketsQuery = useQuery({
    queryKey: [
      "crm",
      "tickets",
      {
        keyword: searchValue,
        ticketCode: getParam("ticketCode"),
        subject: getParam("subject"),
        orderNumber: getParam("orderNumber"),
        priority: getParam("priority"),
        status: getParam("status"),
        statuses: getParam("statuses"),
        hasRma: getBoolParam("hasRma"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        page,
        pageSize,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      ticketsApi.list({
        keyword: searchValue.trim() || undefined,
        ticketCode: getParam("ticketCode"),
        subject: getParam("subject"),
        orderNumber: getParam("orderNumber"),
        priority: getParam("priority"),
        status: getParam("status"),
        statuses: getParam("statuses"),
        hasRma: getBoolParam("hasRma"),
        createdFrom: getParam("createdFrom"),
        createdTo: getParam("createdTo"),
        page,
        pageSize,
        sortBy,
        sortDir,
      }),
  });

  const createTicketMutation = useMutation({
    mutationFn: () =>
      ticketsApi.create({
        userId: newUserId.trim(),
        orderId: newOrderId ? Number(newOrderId) : null,
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        message: newMessage.trim(),
      }),
    onSuccess: (res) => {
      toast(`Đã tạo ticket ${res.ticketCode}`);
      setCreateOpen(false);
      setNewSubject("");
      setNewMessage("");
      void queryClient.invalidateQueries({ queryKey: ["crm", "tickets"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Tạo ticket thất bại",
        "error",
      ),
  });

  const columns = React.useMemo<ColumnDef<TicketSummaryDto, unknown>[]>(
    () => [
      {
        accessorKey: "ticketCode",
        header: "Mã Ticket",
        meta: {
          filter: {
            type: "text",
            paramKey: "ticketCode",
            label: "Mã Ticket",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-primary-ink">
            {row.original.ticketCode}
          </span>
        ),
      },
      {
        accessorKey: "subject",
        header: "Tiêu đề",
        meta: {
          filter: {
            type: "text",
            paramKey: "subject",
            label: "Tiêu đề",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.subject}</div>
            <div className="text-xs text-foreground-subtle">
              {row.original.category} · {row.original.messageCount} tin nhắn
              {row.original.orderNumber ? ` · #${row.original.orderNumber}` : ""}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "customerName",
        header: "Khách hàng",
        cell: ({ row }) => (
          <div>
            <div>{row.original.customerName ?? "Khách hàng"}</div>
            <div className="text-xs text-foreground-subtle">
              {row.original.customerEmail ?? "—"}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "priority",
        header: "Mức độ",
        meta: {
          filter: {
            type: "select",
            paramKey: "priority",
            label: "Mức độ",
            options: [
              { label: "Low", value: "Low" },
              { label: "Normal", value: "Normal" },
              { label: "High", value: "High" },
              { label: "Urgent", value: "Urgent" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge
            variant={
              row.original.priority === "Urgent" ||
              row.original.priority === "High"
                ? "danger"
                : "neutral"
            }
          >
            {row.original.priority}
          </Badge>
        ),
      },
      {
        accessorKey: "hasRma",
        header: "RMA",
        meta: {
          filter: {
            type: "select",
            paramKey: "hasRma",
            label: "RMA",
            options: [
              { label: "Có RMA", value: "true" },
              { label: "Không RMA", value: "false" },
            ],
          },
        },
        cell: ({ row }) =>
          row.original.hasRma ? (
            <Badge variant="warning">Có RMA</Badge>
          ) : (
            <span className="text-foreground-subtle">—</span>
          ),
      },
      {
        accessorKey: "assignedAdminName",
        header: "Phụ trách",
        cell: ({ row }) => (
          <span className="text-xs text-foreground-muted">
            {row.original.assignedAdminName ?? "Chưa giao"}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        meta: {
          filter: {
            type: "multi-select",
            paramKey: "statuses",
            label: "Trạng thái",
            options: [
              { label: "Open", value: "Open" },
              { label: "InProgress", value: "InProgress" },
              { label: "WaitingCustomer", value: "WaitingCustomer" },
              { label: "Resolved", value: "Resolved" },
              { label: "Closed", value: "Closed" },
            ],
          },
        },
        cell: ({ row }) => (
          <Badge
            dot
            variant={
              row.original.status === "Resolved" ||
              row.original.status === "Closed"
                ? "success"
                : row.original.status === "Open"
                  ? "warning"
                  : "info"
            }
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        meta: {
          filter: {
            type: "date-range",
            fromParamKey: "createdFrom",
            toParamKey: "createdTo",
            label: "Ngày tạo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs tabular-nums text-foreground-muted">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hỗ trợ (CSKH) & Đổi trả RMA"
        description="Quản lý ticket hội thoại 2 chiều, phân công xử lý và phê duyệt hoàn tiền RMA."
        actions={
          <Button variant="cta" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Tạo ticket
          </Button>
        }
      />

      <DataTable
        data={ticketsQuery.data?.items ?? []}
        columns={columns}
        manualPagination
        page={page}
        pageSize={pageSize}
        total={ticketsQuery.data?.total ?? 0}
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
        isLoading={ticketsQuery.isLoading}
        searchPlaceholder="Tìm mã ticket, tiêu đề, mã đơn..."
        onRowClick={(row) => navigate(`/orders/tickets/${row.id}`)}
      />

      {/* Create Ticket Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Tạo Ticket hỗ trợ mới">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !newUserId.trim() ||
                !newSubject.trim() ||
                !newMessage.trim()
              )
                return;
              createTicketMutation.mutate();
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Khách hàng *
                </label>
                <Combobox
                  portaled={false}
                  value={newUserId}
                  selectedLabel={selectedUserLabel}
                  onChange={(val, opt) => {
                    setNewUserId(val);
                    setSelectedUserLabel(opt?.label ?? "");
                  }}
                  searchValue={userSearch}
                  onSearchChange={setUserSearch}
                  isLoading={usersSearchQuery.isFetching}
                  placeholder="Chọn khách hàng..."
                  searchPlaceholder="Tìm tên, email, SĐT..."
                  options={(usersSearchQuery.data?.items ?? []).map((u) => ({
                    value: u.id,
                    label: u.fullName || u.email,
                    description: u.email,
                  }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Đơn hàng (tùy chọn)
                </label>
                <Combobox
                  portaled={false}
                  allowClear
                  value={newOrderId}
                  selectedLabel={selectedOrderLabel}
                  onChange={(val, opt) => {
                    setNewOrderId(val);
                    setSelectedOrderLabel(opt?.label ?? "");
                  }}
                  searchValue={orderSearch}
                  onSearchChange={setOrderSearch}
                  isLoading={ordersSearchQuery.isFetching}
                  placeholder="-- Không gắn đơn --"
                  searchPlaceholder="Tìm mã đơn ORD-..., email..."
                  options={(ordersSearchQuery.data?.items ?? []).map((o) => ({
                    value: String(o.orderId),
                    label: o.orderNumber,
                    description: `${o.email ?? o.customerName ?? ""} · ${formatCurrency(o.totalMinor ?? 0)}`,
                  }))}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tiêu đề</label>
              <Input
                required
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Nội dung vấn đề..."
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GeneralInquiry">GeneralInquiry</SelectItem>
                  <SelectItem value="OrderIssue">OrderIssue</SelectItem>
                  <SelectItem value="DefectiveItem">DefectiveItem</SelectItem>
                  <SelectItem value="ReturnRefund">ReturnRefund</SelectItem>
                </SelectContent>
              </Select>
              <Select value={newPriority} onValueChange={setNewPriority}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Textarea
              required
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Nội dung chi tiết..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={
                  !newUserId.trim() ||
                  !newSubject.trim() ||
                  !newMessage.trim() ||
                  createTicketMutation.isPending
                }
              >
                {createTicketMutation.isPending ? "Đang tạo..." : "Tạo Ticket"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
