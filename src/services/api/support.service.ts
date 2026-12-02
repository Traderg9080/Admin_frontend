import { api } from "./client";

export type SupportStatus = "OPEN" | "IN_PROGRESS" | "WAITING_FOR_USER" | "RESOLVED" | "CLOSED";
export type SupportPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type SupportAttachment = { name: string; mimeType: string; size: number; data: string };
export type SupportMessage = { id: string; senderType: "USER" | "ADMIN"; senderId: string; senderName?: string | null; body: string; attachments?: SupportAttachment[] | null; createdAt: string };
export type SupportTicket = {
  id: string; ticketNumber: string; subject: string; category: string; status: SupportStatus; priority: SupportPriority;
  assignedAdminId?: string | null; createdAt: string; updatedAt: string; closedAt?: string | null;
  user?: {
    id: string; name: string; email: string; avatarUrl?: string | null; phone?: string | null; whatsappNumber?: string | null;
    career?: string | null; country?: string | null; status?: string; planLabel?: string;
    credits?: number; aiRequests?: number; emailVerified?: boolean; joinedAt?: string;
    lastLoginAt?: string | null; lastActiveAt?: string | null; subscriptionEndsAt?: string | null;
    createdAt?: string; updatedAt?: string;
  };
  messages?: SupportMessage[]; _count?: { messages: number };
};
export type SupportList = { tickets: SupportTicket[]; stats: { total: number; open: number; waiting: number; resolved: number } };
export type SupportAssignee = { id: string; name: string; email: string };

export const supportService = {
  async list(filters: { status?: string; priority?: string; search?: string } = {}): Promise<SupportList> {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
    if (filters.priority && filters.priority !== "ALL") params.set("priority", filters.priority);
    if (filters.search) params.set("search", filters.search);
    const { data } = await api.get<{ success: boolean; data: SupportList }>(`/admin/support/tickets${params.toString() ? `?${params.toString()}` : ""}`);
    return data.data;
  },
  async assignees(): Promise<SupportAssignee[]> {
    const { data } = await api.get<{ success: boolean; data: { admins: SupportAssignee[] } }>("/admin/support/assignees");
    return data.data.admins;
  },
  async get(id: string): Promise<SupportTicket> {
    const { data } = await api.get<{ success: boolean; data: { ticket: SupportTicket } }>(`/admin/support/tickets/${encodeURIComponent(id)}`);
    return data.data.ticket;
  },
  async reply(id: string, message: string): Promise<SupportTicket> {
    const { data } = await api.post<{ success: boolean; data: { ticket: SupportTicket } }>(`/admin/support/tickets/${encodeURIComponent(id)}/messages`, { message });
    return data.data.ticket;
  },
  async update(id: string, values: Partial<Pick<SupportTicket, "status" | "priority" | "assignedAdminId">>): Promise<SupportTicket> {
    const { data } = await api.patch<{ success: boolean; data: { ticket: SupportTicket } }>(`/admin/support/tickets/${encodeURIComponent(id)}`, values);
    return data.data.ticket;
  },
};
