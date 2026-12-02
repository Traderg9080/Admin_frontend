import { api } from "./client";

export type FieldType = "text" | "email" | "number" | "date" | "textarea" | "select" | "radio" | "checkbox" | "file";
export type PassportField = {
  id: string;
  label: string;
  key: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  options: string[];
  order: number;
  active: boolean;
  imageUrl?: string | null;
};
export type PassportAnswer = string | string[] | boolean | number | null;
export type PassportSubmission = {
  id: string;
  userId: string;
  userName: string;
  email: string;
  submittedAt: string;
  updatedAt: string;
  answers: Record<string, PassportAnswer>;
};
export type SubmissionPage = { items: PassportSubmission[]; total: number; page: number; pageSize: number };

export const passportBuilderService = {
  async listFields(): Promise<PassportField[]> {
    const { data } = await api.get<PassportField[]>("/admin/trader-passport/fields");
    return data;
  },
  async saveField(field: PassportField): Promise<PassportField> {
    // The builder uses id="" for a new draft. Omit id entirely so the strict Zod API schema accepts it.
    const { id, ...fieldData } = field;
    const payload = { ...fieldData, imageUrl: field.imageUrl ?? null };
    const { data } = id
      ? await api.patch<PassportField>(`/admin/trader-passport/fields/${encodeURIComponent(id)}`, payload)
      : await api.post<PassportField>("/admin/trader-passport/fields", payload);
    return data;
  },
  async removeField(id: string): Promise<void> {
    await api.delete(`/admin/trader-passport/fields/${encodeURIComponent(id)}`);
  },
  async reorderFields(ids: string[]): Promise<void> {
    await api.patch("/admin/trader-passport/fields/order", { fieldIds: ids });
  },
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("image", file);
    const { data } = await api.post<{ url: string }>("/admin/trader-passport/uploads", form);
    return data.url;
  },
  async listSubmissions(params: { page: number; pageSize: number; search: string }): Promise<SubmissionPage> {
    const { data } = await api.get<SubmissionPage>("/admin/trader-passport/submissions", { params });
    return data;
  },
  async getSubmission(id: string): Promise<PassportSubmission> {
    const { data } = await api.get<PassportSubmission>(`/admin/trader-passport/submissions/${encodeURIComponent(id)}`);
    return data;
  }
};
