import { api } from "./client";

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL" | "NEGOTIATION" | "WON" | "LOST";
export type LeadSource = "WEBSITE" | "REFERRAL" | "SOCIAL" | "CAMPAIGN" | "SUPPORT" | "MANUAL" | "OTHER";
export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  source: LeadSource;
  status: LeadStatus;
  interestedPlan: string;
  estimatedValue: number;
  currency: "INR" | "USD";
  owner: string;
  notes: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  convertedAt: string | null;
  lostReason: string | null;
  userId: string | null;
};
export type LeadInput = Omit<Lead, "createdAt" | "updatedAt" | "convertedAt">;
export type Enquiry = {
  id: string;
  leadId: string;
  subject: string;
  message: string;
  channel: "EMAIL" | "CHAT" | "PHONE" | "FORM" | "SOCIAL" | "OTHER";
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  receivedAt: string;
  response: string;
};
export type EnquiryInput = Omit<Enquiry, "receivedAt">;
export type FollowUp = {
  id: string;
  leadId: string;
  title: string;
  dueAt: string;
  method: "CALL" | "EMAIL" | "WHATSAPP" | "MEETING" | "OTHER";
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  assignedTo: string;
  outcome: string;
  createdAt: string;
  completedAt: string | null;
};
export type FollowUpInput = Omit<FollowUp, "createdAt" | "completedAt">;
export type SalesConfig = { leads: Lead[]; enquiries: Enquiry[]; followUps: FollowUp[] };

/** Sales & Leads is API-backed only. No fixture/demo records are returned. */
export const salesLeadsService = {
  async getConfig(): Promise<SalesConfig> {
    const { data } = await api.get<SalesConfig>("/admin/sales/config");
    return data;
  },

  async saveLead(input: LeadInput): Promise<Lead> {
    const { data } = input.id
      ? await api.patch<Lead>(`/admin/sales/leads/${encodeURIComponent(input.id)}`, input)
      : await api.post<Lead>("/admin/sales/leads", input);
    return data;
  },

  async saveEnquiry(input: EnquiryInput): Promise<Enquiry> {
    const { data } = input.id
      ? await api.patch<Enquiry>(`/admin/sales/enquiries/${encodeURIComponent(input.id)}`, input)
      : await api.post<Enquiry>("/admin/sales/enquiries", input);
    return data;
  },

  async saveFollowUp(input: FollowUpInput): Promise<FollowUp> {
    const { data } = input.id
      ? await api.patch<FollowUp>(`/admin/sales/follow-ups/${encodeURIComponent(input.id)}`, input)
      : await api.post<FollowUp>("/admin/sales/follow-ups", input);
    return data;
  },

  async setLeadOutcome(
    id: string,
    action: "WON" | "LOST" | "REOPEN",
    reason: string,
  ): Promise<Lead> {
    const { data } = await api.post<Lead>(
      `/admin/sales/leads/${encodeURIComponent(id)}/outcome`,
      { action, reason },
    );
    return data;
  },
};
