import { api } from "./client";

export type AdminPollOption = { id: string; label: string; position: number; votes: number; imageData?: string | null };
export type AdminPoll = {
  id: string;
  question: string;
  description: string;
  category: string;
  status: "DRAFT" | "ACTIVE" | "CLOSED" | "ARCHIVED";
  startsAt: string | null;
  endsAt: string | null;
  allowMultiple: boolean;
  showResults: boolean;
  createdAt: string;
  updatedAt: string;
  totalVotes: number;
  voterCount: number;
  options: AdminPollOption[];
  bannerImage?: string | null;
  icon?: string | null;
  themeColor?: string | null;
};
export type PollInput = {
  question: string;
  description: string;
  category: string;
  options: string[];
  optionImages?: Array<string | null>;
  bannerImage?: string;
  icon?: string;
  themeColor?: string;
  status: "DRAFT" | "ACTIVE";
  startsAt: string | null;
  endsAt: string | null;
  allowMultiple: boolean;
  showResults: boolean;
};
type ApiEnvelope<T> = { success: boolean; data: T; message?: string };

export const pollingService = {
  async list(): Promise<AdminPoll[]> {
    const { data } = await api.get<ApiEnvelope<{ polls: AdminPoll[] }>>("/admin/polling");
    return data.data.polls ?? [];
  },
  async create(input: PollInput): Promise<AdminPoll> {
    const { data } = await api.post<ApiEnvelope<{ poll: AdminPoll }>>("/admin/polling", input);
    return data.data.poll;
  },
  async voters(id: string, page = 1, limit = 100) {
    const { data } = await api.get<ApiEnvelope<{ voters: Array<{
      id: string; userId: string; name: string; email: string | null;
      choices: Array<{ id: string; label: string }>; votedAt: string;
    }>; page: number; limit: number; total: number }>>(`/admin/polling/${id}/voters`, { params: { page, limit } });
    return data.data;
  },
  async archive(id: string) {
    const { data } = await api.delete(`/admin/polling/${id}`);
    return data;
  },
  async deletePermanently(id: string) {
    const { data } = await api.delete(`/admin/polling/${id}/permanent`);
    return data;
  }
};
