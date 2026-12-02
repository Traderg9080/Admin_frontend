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
const tokenKey = "twai_admin_access_token";

export const authService = {
  async login(body: LoginPayload): Promise<void> {
    if (mock) {
      sessionStorage.setItem(storageKey, body.email);
      return;
    }

    const response = await api.post("/auth/login", body);
    const accessToken = response.data?.data?.accessToken;

    if (typeof accessToken !== "string" || !accessToken) {
      console.error("[TWAI admin auth] Login response did not contain data.accessToken");
      throw new Error("Login succeeded but the server did not return an access token.");
    }

    sessionStorage.setItem(tokenKey, accessToken);
    console.info("[TWAI admin auth] Login token saved for this browser tab");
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

    try {
      await api.post("/auth/logout");
    } finally {
      sessionStorage.removeItem(tokenKey);
      console.info("[TWAI admin auth] Local admin token cleared");
    }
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
