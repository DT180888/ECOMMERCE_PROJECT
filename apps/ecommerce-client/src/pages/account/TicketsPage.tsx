import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChatCenteredText, Plus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  accountApi,
  CreateTicketRmaDialog,
  StatusBadge,
  TicketThread,
} from "@/features/account";
import { cn } from "@/lib/cn";
import { formatDateTime, getTicketStatusMeta } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";

const PAGE_SIZE = 10;

const TICKET_TABS = [
  { key: "all", label: "Tất cả" },
  { key: "WaitingCustomer", label: "Chờ bạn phản hồi" },
  { key: "Open", label: "Mới gửi" },
  { key: "InProgress", label: "Đang xử lý" },
  { key: "Resolved", label: "Đã giải quyết" },
] as const;

export default function TicketsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const queryParams = {
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
    pageSize: PAGE_SIZE,
  };

  const ticketsQuery = useQuery({
    queryKey: queryKeys.account.tickets(queryParams),
    queryFn: () => accountApi.getTickets(queryParams),
  });

  const tickets = useMemo(
    () => ticketsQuery.data?.items ?? [],
    [ticketsQuery.data?.items]
  );
  const total = ticketsQuery.data?.total ?? 0;

  useEffect(() => {
    if (tickets.length > 0 && selectedTicketId === null) {
      setSelectedTicketId(tickets[0].id);
    }
  }, [tickets, selectedTicketId]);

  const handleTabChange = (val: string) => {
    setStatusFilter(val);
    setPage(1);
    setSelectedTicketId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Hỗ trợ & Yêu cầu đổi trả (RMA)
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Gửi yêu cầu hỗ trợ hoặc đổi trả hàng và trao đổi trực tiếp với CSKH.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tạo yêu cầu mới
        </Button>
      </div>

      <Tabs value={statusFilter} onValueChange={handleTabChange}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {TICKET_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {ticketsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-7">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={<ChatCenteredText className="h-6 w-6" />}
          title="Chưa có phiếu hỗ trợ nào"
          description="Khi bạn cần hỗ trợ đơn hàng hoặc yêu cầu đổi trả (RMA), hãy tạo phiếu mới tại đây."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Gửi yêu cầu hỗ trợ
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {tickets.map((t) => {
              const isSelected = selectedTicketId === t.id;
              const isWaitingCustomer =
                t.status.toLowerCase() === "waitingcustomer";

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicketId(t.id)}
                  className={cn(
                    "w-full rounded-xl border bg-surface p-4 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "border-primary ring-1 ring-primary"
                      : isWaitingCustomer
                        ? "border-warning-border bg-warning-bg/30 hover:border-warning"
                        : "border-border hover:border-border-strong"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-foreground-muted">
                      {t.ticketCode}
                    </span>
                    <StatusBadge meta={getTicketStatusMeta(t.status)} />
                  </div>

                  <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-foreground">
                    {t.subject}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-foreground-muted">
                    {t.hasRma && <Badge variant="neutral">RMA</Badge>}
                    {t.orderNumber && <span>Đơn #{t.orderNumber}</span>}
                    <span>· {t.messageCount} tin nhắn</span>
                  </div>

                  <p className="mt-1 text-[11px] text-foreground-subtle">
                    {formatDateTime(t.createdAt)}
                  </p>
                </button>
              );
            })}

            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              onPageChange={setPage}
            />
          </div>

          <div className="lg:col-span-7">
            {selectedTicketId !== null ? (
              <TicketThread ticketId={selectedTicketId} />
            ) : (
              <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-foreground-muted">
                Chọn một phiếu hỗ trợ ở danh sách bên trái để xem hội thoại.
              </div>
            )}
          </div>
        </div>
      )}

      <CreateTicketRmaDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(ticketId) => setSelectedTicketId(ticketId)}
      />
    </div>
  );
}
