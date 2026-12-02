import { api } from "./client";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type UserPlan = string;
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  whatsappNumber?: string | null;
  career?: string | null;
  avatarUrl?: string | null;
  country?: string | null;
  status: UserStatus;
  plan: UserPlan;
  joinedAt: string;
  lastLoginAt: string | null;
  subscriptionEndsAt?: string | null;
  credits: number;
  aiRequests: number;
  lastActiveAt?: string | null;
  emailVerified: boolean;
};
export type UserList = { items: AdminUser[]; total: number; page: number; pageSize: number };

export const usersService = {
  async list(params: { page: number; pageSize: number; search?: string; status?: string }): Promise<UserList> {
    const { data } = await api.get<UserList>("/admin/users", { params });
    return data;
  },
  async get(id: string): Promise<AdminUser> {
    const { data } = await api.get<AdminUser>(`/admin/users/${encodeURIComponent(id)}`);
    return data;
  },
  async setStatus(id: string, status: UserStatus, reason: string): Promise<AdminUser> {
    const { data } = await api.patch<AdminUser>(`/admin/users/${encodeURIComponent(id)}/status`, { status, reason });
    return data;
  }
};
