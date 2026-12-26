import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChatCenteredText, Plus } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  accountApi,
  CreateTicketRmaDialog,
  getTicketCategoryLabel,
  QueryErrorState,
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
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 1024px)").matches
      : true
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (e.matches) {
        setMobileSheetOpen(false);
      }
    };
    setIsDesktop(mql.matches);
    if (mql.matches) {
      setMobileSheetOpen(false);
    }
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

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
    setMobileSheetOpen(false);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    setSelectedTicketId(null);
    setMobileSheetOpen(false);
  };

  const handleSelectTicket = (ticketId: number) => {
    setSelectedTicketId(ticketId);
    if (!isDesktop) {
      setMobileSheetOpen(true);
    }
  };

  return (
    <>
      <h1 className="sr-only">Hỗ trợ & Yêu cầu đổi trả (RMA)</h1>
      <div className="flex flex-col gap-3 sm:gap-4">

      {/* Mobile & Tablet: Select + Create button (< lg, aligns with AccountLayout sidebar breakpoint) */}
      <div className="flex items-center gap-2 px-4 sm:px-0 lg:hidden">
        <Select value={statusFilter} onValueChange={handleTabChange}>
          <SelectTrigger
            aria-label="Lọc phiếu hỗ trợ theo trạng thái"
            className="flex-1 bg-surface shadow-card"
          >
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            {TICKET_TABS.map((tab) => (
              <SelectItem key={tab.key} value={tab.key}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="h-10 shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tạo yêu cầu
        </Button>
      </div>

      {/* Desktop: Flush underline bar + Create button (>= lg) */}
      <div className="hidden items-center justify-between gap-3 overflow-hidden rounded-lg border border-border bg-surface pr-3 shadow-card lg:flex">
        <Tabs
          value={statusFilter}
          onValueChange={handleTabChange}
          className="min-w-0 flex-1"
        >
          <TabsList className="no-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-0 bg-transparent px-2 py-0">
            {TICKET_TABS.map((tab) => (
              <TabsTrigger
                key={tab.key}
                value={tab.key}
                className="h-11 rounded-none border-b-2 border-transparent px-3.5 text-foreground-muted hover:text-foreground focus-visible:ring-inset data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button size="sm" onClick={() => setCreateOpen(true)} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tạo yêu cầu mới
        </Button>
      </div>

      {ticketsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-6 px-4 sm:px-0 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
          <div className="hidden lg:col-span-7 lg:block">
            <Skeleton className="h-80 w-full rounded-lg" />
          </div>
        </div>
      ) : ticketsQuery.isError ? (
        <div className="px-4 sm:px-0">
          <QueryErrorState
            title="Không thể tải danh sách phiếu hỗ trợ"
            onRetry={() => void ticketsQuery.refetch()}
            isRetrying={ticketsQuery.isFetching}
          />
        </div>
      ) : tickets.length === 0 ? (
        <div className="mobile-bleed-surface">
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
        </div>
      ) : (
        <div className="grid grid-cols-1 overflow-hidden rounded-none border-x-0 border-y border-border bg-surface shadow-card sm:rounded-lg sm:border lg:grid-cols-12 lg:divide-x lg:divide-border">
          <div className="lg:col-span-5">
            <div className="divide-y divide-border-subtle">
              {tickets.map((t) => {
                const isSelected = selectedTicketId === t.id;
                const isWaitingCustomer =
                  t.status.toLowerCase() === "waitingcustomer";

                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectTicket(t.id)}
                    className={cn(
                      "w-full cursor-pointer border-l-2 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      isSelected
                        ? "border-l-primary bg-primary-soft/60"
                        : isWaitingCustomer
                          ? "border-l-warning bg-warning-bg/50 hover:bg-warning-bg"
                          : "border-l-transparent hover:bg-surface-subtle"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="price-text font-mono text-xs font-medium text-foreground-muted">
                        {t.ticketCode}
                      </span>
                      <StatusBadge meta={getTicketStatusMeta(t.status)} />
                    </div>

                    <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-foreground">
                      {t.subject}
                    </p>

                    <div className="price-text mt-2 flex flex-wrap items-center gap-2 text-xs text-foreground-muted">
                      <span>{getTicketCategoryLabel(t.category)}</span>
                      {t.hasRma && <Badge variant="neutral">RMA</Badge>}
                      {t.orderNumber && <span>· Đơn #{t.orderNumber}</span>}
                      <span>· {t.messageCount} tin nhắn</span>
                    </div>

                    <p className="price-text mt-1 text-[11px] text-foreground-subtle">
                      {formatDateTime(t.createdAt)}
                    </p>
                  </button>
                );
              })}
            </div>

            {total > PAGE_SIZE && (
              <div className="px-4 pb-4">
                <Pagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  total={total}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>

          <div className="hidden lg:col-span-7 lg:block">
            {isDesktop ? (
              selectedTicketId !== null ? (
                <TicketThread key={selectedTicketId} ticketId={selectedTicketId} />
              ) : (
                <div className="p-8 text-center text-sm text-foreground-muted">
                  Chọn một phiếu hỗ trợ ở danh sách bên trái để xem hội thoại.
                </div>
              )
            ) : null}
          </div>
        </div>
      )}

      {/* Mobile/Tablet Ticket Thread Drawer (< lg) */}
      <Sheet
        open={!isDesktop && mobileSheetOpen}
        onOpenChange={setMobileSheetOpen}
      >
        <SheetContent
          title="Chi tiết phiếu hỗ trợ"
          side="right"
          className="w-full max-w-lg lg:hidden"
        >
          {!isDesktop && selectedTicketId !== null ? (
            <TicketThread key={selectedTicketId} ticketId={selectedTicketId} />
          ) : null}
        </SheetContent>
      </Sheet>

      <CreateTicketRmaDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(ticketId) => {
          setSelectedTicketId(ticketId);
          if (!isDesktop) {
            setMobileSheetOpen(true);
          }
        }}
      />
      </div>
    </>
  );
}
