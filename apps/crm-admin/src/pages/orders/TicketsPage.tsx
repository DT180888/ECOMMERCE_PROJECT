import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "@phosphor-icons/react";
import {
  getTicketCategoryLabel,
  getTicketPriorityLabel,
  getTicketPriorityTone,
  getTicketStatusLabel,
  getTicketStatusTone,
  ordersApi,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  ticketsApi,
  type TicketSummaryDto,
} from "@/features/orders";
import { usersApi } from "@/features/customers";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast";
import { useTableUrlFilters } from "@/lib/use-table-url-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { DataView } from "@/components/ui/data-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TicketsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    searchParams,
    setSearchParams,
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

  React.useEffect(() => {
    if (searchParams.get("create") === "1") {
      setCreateOpen(true);
    }
  }, [searchParams]);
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
  const [formError, setFormError] = React.useState("");

  const resetCreateForm = React.useCallback(() => {
    setNewUserId("");
    setSelectedUserLabel("");
    setUserSearch("");
    setNewOrderId("");
    setSelectedOrderLabel("");
    setOrderSearch("");
    setNewSubject("");
    setNewCategory("GeneralInquiry");
    setNewPriority("Normal");
    setNewMessage("");
    setFormError("");
  }, []);

  React.useEffect(() => {
    const t = window.setTimeout(
      () => setDebouncedUserSearch(userSearch.trim()),
      250,
    );
    return () => window.clearTimeout(t);
  }, [userSearch]);

  React.useEffect(() => {
    const t = window.setTimeout(
      () => setDebouncedOrderSearch(orderSearch.trim()),
      250,
    );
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
      toast(`Đã tạo ticket ${res.ticketCode}`, "success");
      setCreateOpen(false);
      resetCreateForm();
      if (searchParams.get("create") === "1") {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            next.delete("create");
            return next;
          },
          { replace: true },
        );
      }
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
            key: "ticketCode",
            placeholder: "Tìm mã ticket...",
          },
        },
        cell: ({ row }) => (
          <Link
            to={`/orders/tickets/${row.original.id}`}
            onClick={(e) => e.stopPropagation()}
            className="rounded font-mono font-semibold text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {row.original.ticketCode}
          </Link>
        ),
      },
      {
        accessorKey: "subject",
        header: "Tiêu đề",
        meta: {
          filter: {
            type: "text",
            key: "subject",
            placeholder: "Tìm tiêu đề...",
          },
        },
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.subject}</div>
            <div className="text-xs text-foreground-subtle">
              {getTicketCategoryLabel(row.original.category)} ·{" "}
              {row.original.messageCount} tin nhắn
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
            key: "priority",
            options: Object.entries(TICKET_PRIORITY_LABELS).map(
              ([value, label]) => ({ label, value }),
            ),
          },
        },
        cell: ({ row }) => (
          <Badge variant={getTicketPriorityTone(row.original.priority)}>
            {getTicketPriorityLabel(row.original.priority)}
          </Badge>
        ),
      },
      {
        accessorKey: "hasRma",
        header: "RMA",
        meta: {
          filter: {
            type: "select",
            key: "hasRma",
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
            key: "statuses",
            options: Object.entries(TICKET_STATUS_LABELS).map(
              ([value, label]) => ({ label, value }),
            ),
          },
        },
        cell: ({ row }) => (
          <Badge dot variant={getTicketStatusTone(row.original.status)}>
            {getTicketStatusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        meta: {
          filter: {
            type: "date-range",
            fromKey: "createdFrom",
            toKey: "createdTo",
          },
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [],
  );

  const activeQuickTab = React.useMemo(() => {
    if (getBoolParam("hasRma") === true) return "rma";
    if (getParam("priority") === "Urgent") return "urgent";
    if (getParam("statuses") === "Open,InProgress,WaitingCustomer")
      return "open";
    return "all";
  }, [getBoolParam, getParam]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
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

      <DataView.Root
        fillHeight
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
        isFetching={ticketsQuery.isFetching}
        isError={ticketsQuery.isError}
        errorMessage={
          ticketsQuery.error instanceof Error
            ? ticketsQuery.error.message
            : undefined
        }
        onRetry={() => void ticketsQuery.refetch()}
      >
        <DataView.Toolbar
          searchPlaceholder="Tìm mã ticket, tiêu đề, mã đơn..."
          filters={
            <div
              role="group"
              aria-label="Lọc nhanh ticket"
              className="inline-flex h-9 flex-wrap items-center gap-1 rounded-md border border-border bg-surface-subtle p-1"
            >
              {(
                [
                  { id: "all", label: "Tất cả" },
                  { id: "open", label: "Cần xử lý" },
                  { id: "rma", label: "Có RMA" },
                  { id: "urgent", label: "Khẩn cấp" },
                ] as const
              ).map((tab) => {
                const active = activeQuickTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (tab.id === "all") {
                        setFilters({
                          statuses: undefined,
                          hasRma: undefined,
                          priority: undefined,
                        });
                      } else if (tab.id === "open") {
                        setFilters({
                          statuses: "Open,InProgress,WaitingCustomer",
                          hasRma: undefined,
                          priority: undefined,
                        });
                      } else if (tab.id === "rma") {
                        setFilters({
                          statuses: undefined,
                          hasRma: "true",
                          priority: undefined,
                        });
                      } else {
                        setFilters({
                          statuses: undefined,
                          hasRma: undefined,
                          priority: "Urgent",
                        });
                      }
                    }}
                    className={`inline-flex h-full items-center rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${
                      active
                        ? "bg-primary-soft font-semibold text-primary-ink"
                        : "text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />
        <DataView.FilterChips />
        <DataView.Content<TicketSummaryDto>
          onRowClick={(row) => navigate(`/orders/tickets/${row.id}`)}
        />
        <DataView.Pagination />
      </DataView.Root>

      {/* Create Ticket Dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(next) => {
          setCreateOpen(next);
          if (!next) {
            resetCreateForm();
            if (searchParams.get("create") === "1") {
              setSearchParams(
                (prev) => {
                  const nextParams = new URLSearchParams(prev);
                  nextParams.delete("create");
                  return nextParams;
                },
                { replace: true },
              );
            }
          }
        }}
      >
        <DialogContent title="Tạo Ticket hỗ trợ mới" className="max-w-xl">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUserId.trim()) {
                setFormError("Vui lòng chọn khách hàng cần hỗ trợ.");
                return;
              }
              if (!newSubject.trim()) {
                setFormError("Vui lòng nhập tiêu đề ticket.");
                return;
              }
              if (!newMessage.trim()) {
                setFormError("Vui lòng nhập nội dung chi tiết.");
                return;
              }
              setFormError("");
              createTicketMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="create-ticket-user">Khách hàng *</Label>
                <Combobox
                  id="create-ticket-user"
                  portaled={false}
                  value={newUserId}
                  selectedLabel={selectedUserLabel}
                  onChange={(val, opt) => {
                    setNewUserId(val);
                    setSelectedUserLabel(opt?.label ?? "");
                    if (formError) setFormError("");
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
              <div className="space-y-1.5">
                <Label htmlFor="create-ticket-order">Đơn hàng (tùy chọn)</Label>
                <Combobox
                  id="create-ticket-order"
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
            <div className="space-y-1.5">
              <Label htmlFor="ticket-subject">Tiêu đề *</Label>
              <Input
                id="ticket-subject"
                required
                value={newSubject}
                onChange={(e) => {
                  setNewSubject(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="Nội dung vấn đề..."
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-category">Phân loại</Label>
                <Select value={newCategory} onValueChange={setNewCategory}>
                  <SelectTrigger id="ticket-category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TICKET_CATEGORY_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ticket-priority">Mức độ ưu tiên</Label>
                <Select value={newPriority} onValueChange={setNewPriority}>
                  <SelectTrigger id="ticket-priority" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TICKET_PRIORITY_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ticket-message">Nội dung chi tiết *</Label>
              <Textarea
                id="ticket-message"
                required
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  if (formError) setFormError("");
                }}
                placeholder="Mô tả chi tiết vấn đề hoặc yêu cầu hỗ trợ..."
              />
            </div>
            {formError && (
              <p
                role="alert"
                className="rounded-lg bg-danger-bg px-3 py-2 text-xs font-medium text-danger"
              >
                {formError}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCreateOpen(false);
                  resetCreateForm();
                }}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="cta"
                disabled={createTicketMutation.isPending}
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
