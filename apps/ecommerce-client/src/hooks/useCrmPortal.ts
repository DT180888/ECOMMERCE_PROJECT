import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyLoyaltyDashboard,
  listMyTickets,
  getMyTicketDetail,
  createMyTicket,
  sendMyTicketMessage,
  type CreateTicketRequest,
} from "@my-project/api";

export const CRM_PORTAL_KEYS = {
  loyalty: ["crm", "me", "loyalty"] as const,
  tickets: (params?: Record<string, any>) => ["crm", "me", "tickets", params] as const,
  ticketDetail: (id: number) => ["crm", "me", "tickets", id] as const,
};

// 1. Hook lấy dữ liệu Hạng thành viên & Điểm tích lũy
export const useMyLoyalty = () => {
  return useQuery({
    queryKey: CRM_PORTAL_KEYS.loyalty,
    queryFn: getMyLoyaltyDashboard,
    staleTime: 1000 * 60 * 3, // 3 phút
    retry: 1,
  });
};

// 2. Hook danh sách Ticket của khách
export const useMyTickets = (params?: { status?: string; page?: number; pageSize?: number }) => {
  return useQuery({
    queryKey: CRM_PORTAL_KEYS.tickets(params),
    queryFn: () => listMyTickets(params),
    staleTime: 1000 * 30, // 30s
  });
};

// 3. Hook chi tiết Ticket + tin nhắn trao đổi
export const useMyTicketDetail = (ticketId: number, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: CRM_PORTAL_KEYS.ticketDetail(ticketId),
    queryFn: () => getMyTicketDetail(ticketId),
    enabled: options?.enabled !== false && ticketId > 0,
    staleTime: 1000 * 15,
  });
};

// 4. Hook gửi yêu cầu Ticket / RMA mới
export const useCreateMyTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTicketRequest) => createMyTicket(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crm", "me", "tickets"] });
    },
  });
};

// 5. Hook gửi phản hồi tin nhắn trong Ticket
export const useSendTicketMessage = (ticketId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ message, attachments }: { message: string; attachments?: string[] }) =>
      sendMyTicketMessage(ticketId, message, attachments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CRM_PORTAL_KEYS.ticketDetail(ticketId) });
      queryClient.invalidateQueries({ queryKey: ["crm", "me", "tickets"] });
    },
  });
};

