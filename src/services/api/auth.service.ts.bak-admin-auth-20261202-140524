import { api } from "./client";

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = LoginPayload & {
  name: string;
};

type ApiError = {
  userMessage?: string;
  response?: {
    data?: {
      message?: string;
    };
  };
};

const mock = process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
const storageKey = "twai_admin_preview";

export const authService = {
  async login(body: LoginPayload): Promise<void> {
    if (mock) {
      sessionStorage.setItem(storageKey, body.email);
      return;
    }

    await api.post("/auth/login", body);
  },

  async register(body: RegisterPayload): Promise<void> {
    if (mock) return;
    await api.post("/auth/register", body);
  },

  async me() {
    if (mock) {
      const email = sessionStorage.getItem(storageKey);
      if (!email) throw new Error("Not signed in");
      return { email };
    }

    const { data } = await api.get("/auth/me");
    return data;
  },

  async logout(): Promise<void> {
    if (mock) {
      sessionStorage.removeItem(storageKey);
      return;
    }

    await api.post("/auth/logout");
  },

  async forgotPassword(email: string): Promise<void> {
    if (mock) return;
    await api.post("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    if (mock) {
      throw new Error("Password reset is unavailable in preview mode.");
    }

    await api.post("/auth/reset-password", { token, password });
  },

  errorMessage(error: unknown): string {
    const apiError = error as ApiError;
    return (
      apiError.response?.data?.message ||
      apiError.userMessage ||
      (error instanceof Error ? error.message : "") ||
      "Request failed. Please try again."
    );
  }
};
